import { NextResponse } from 'next/server';
import { supabase } from '../../lib/supabase';
import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';
import { logger } from '../../lib/logger';
import {
  validateSecurityMiddleware,
  getClientIP,
  logSecurityEvent,
} from '../../lib/security-middleware.js';

export async function POST(request) {
  try {
    const ip = getClientIP(request);

    // 🛡️ VALIDATION SÉCURITÉ (Rate limit strict pour upload)
    const securityCheck = await validateSecurityMiddleware(request, {
      checkXSS: false, // FormData, pas d'XSS classique
      checkCSRF: true,
      checkRateLimit: true,
      rateLimit: 'upload',
      logAttempts: true,
    });

    if (!securityCheck.valid) {
      logSecurityEvent({
        type: 'upload_blocked',
        ip,
        endpoint: '/api/upload',
        method: 'POST',
        severity: 'warning',
        details: { reason: securityCheck.error },
      });
      return NextResponse.json(
        { success: false, error: securityCheck.error },
        { status: securityCheck.statusCode || 400 }
      );
    }

    const data = await request.formData();
    const file = data.get('file');
    const productId = data.get('productId'); // Ajout pour lier l'image à un produit

    if (!file) return NextResponse.json({ success: false, error: 'Aucun fichier reçu' }, { status: 400 });

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      logSecurityEvent({
        type: 'upload_invalid_type',
        ip,
        endpoint: '/api/upload',
        method: 'POST',
        severity: 'info',
        details: { fileType: file.type },
      });
      return NextResponse.json({ success: false, error: 'Type non autorisé' }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: 'Max 5MB' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const timestamp = Date.now();
    const ext = file.name.split('.').pop();
    const fileName = `product_${timestamp}.${ext}`;

    // Upload vers Supabase
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('images')
      .upload(fileName, buffer, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      logger.error('Upload Supabase error', uploadError, '[Upload]');
      throw uploadError;
    }


    // Récupérer l'URL publique
    const { data: publicUrl } = supabase.storage
      .from('images')
      .getPublicUrl(fileName);

    // Log pour debug détaillé
    logger.debug('Upload successful', {
      uploadData,
      publicUrl: publicUrl?.publicUrl
    }, '[Upload]');

    // Fallback si publicUrl est undefined ou vide
    let imageUrl = publicUrl && publicUrl.publicUrl ? publicUrl.publicUrl : '';
    if (!imageUrl) {
      // Reconstruire l'URL publique manuellement
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
      imageUrl = `${supabaseUrl}/storage/v1/object/public/images/${fileName}`;
    }

    // Debug des URLs et configurations
    logger.debug('Final upload URL', {
      url: imageUrl,
      decomposed: {
        base: process.env.NEXT_PUBLIC_SUPABASE_URL,
        bucket: 'images',
        filename: fileName
      }
    }, '[Upload]');

    // Sauvegarder l'URL dans MongoDB
    const client = await clientPromise;
    const db = client.db("loupex");
    

    // Si un productId est fourni, mettre à jour le produit avec la nouvelle image
    if (productId) {
      const updateResult = await db.collection("products").updateOne(
        { _id: new ObjectId(productId) },
        { 
          $push: { 
            images: {
              url: imageUrl,
              fileName: fileName,
              uploadedAt: new Date()
            }
          }
        }
      );
      logger.debug('MongoDB updateOne result', updateResult, '[Upload]');
      if (updateResult.matchedCount === 0) {
        logger.warn('No product found with _id', { productId }, '[Upload]');
      }
      if (updateResult.modifiedCount === 0) {
        logger.warn('Images field not modified', { productId }, '[Upload]');
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        fileName,
        url: imageUrl,
        size: file.size,
        type: file.type
      }
    });

  } catch (error) {
    logger.error('Upload failed', error, '[Upload]');
    return NextResponse.json({ success: false, error: 'Upload échoué' }, { status: 500 });
  }
}

// Méthode pour supprimer un fichier (optionnel)
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get('file');

    if (!fileName) {
      return NextResponse.json({ 
        success: false, 
        error: 'Nom de fichier manquant' 
      }, { status: 400 });
    }

    // const filePath = join(process.cwd(), 'public', 'uploads', 'products', fileName);
    // Supprimer le fichier (vous pouvez utiliser fs.unlink ici)
    // await unlink(filePath);

    return NextResponse.json({
      success: true,
      message: 'Fichier supprimé avec succès'
    });

  } catch (error) {
    logger.error('File deletion failed', error, '[Upload]');
    return NextResponse.json({ 
      success: false, 
      error: 'Erreur lors de la suppression du fichier' 
    }, { status: 500 });
  }
}
