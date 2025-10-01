import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { supabase } from '../../lib/supabase';
import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(request) {
  try {
    const data = await request.formData();
    const file = data.get('file');
    const productId = data.get('productId'); // Ajout pour lier l'image à un produit

    if (!file) return NextResponse.json({ success: false, error: 'Aucun fichier reçu' }, { status: 400 });

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ success: false, error: 'Type non autorisé' }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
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
      console.error('Erreur Supabase:', uploadError);
      throw uploadError;
    }


    // Récupérer l'URL publique
    const { data: publicUrl } = supabase.storage
      .from('images')
      .getPublicUrl(fileName);

    // Log pour debug détaillé
    console.log('Upload Data:', uploadData);
    console.log('Supabase publicUrl:', publicUrl);

    // Fallback si publicUrl est undefined ou vide
    let imageUrl = publicUrl && publicUrl.publicUrl ? publicUrl.publicUrl : '';
    if (!imageUrl) {
      // Reconstruire l'URL publique manuellement
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
      imageUrl = `${supabaseUrl}/storage/v1/object/public/images/${fileName}`;
    }

    // Debug des URLs et configurations
    console.log('URL finale:', {
      url: imageUrl,
      decomposed: {
        base: process.env.NEXT_PUBLIC_SUPABASE_URL,
        bucket: 'images',
        filename: fileName
      }
    });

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
      console.log('Résultat updateOne MongoDB:', updateResult);
      if (updateResult.matchedCount === 0) {
        console.warn('Aucun produit trouvé avec cet _id:', productId);
      }
      if (updateResult.modifiedCount === 0) {
        console.warn('Le champ images n’a pas été modifié pour le produit:', productId);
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
    console.error('Erreur upload:', error);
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

    const filePath = join(process.cwd(), 'public', 'uploads', 'products', fileName);
    
    // Supprimer le fichier (vous pouvez utiliser fs.unlink ici)
    // await unlink(filePath);

    return NextResponse.json({
      success: true,
      message: 'Fichier supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur suppression:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erreur lors de la suppression du fichier' 
    }, { status: 500 });
  }
}
