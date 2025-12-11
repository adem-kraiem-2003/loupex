'use client';

import { Facebook, Instagram } from 'lucide-react';

interface SocialLinksProps {
  variant?: 'mobile' | 'footer' | 'compact';
  showTitle?: boolean;
  showCopyright?: boolean;
  showDescription?: boolean;
  className?: string;
}

export default function SocialLinks({ 
  variant = 'mobile', 
  showTitle = true, 
  showCopyright = true,
  showDescription = false,
  className = ''
}: SocialLinksProps) {
  const isFooter = variant === 'footer';
  const isCompact = variant === 'compact';

  // Version compacte pour mobile optimisé
  if (isCompact) {
    return (
      <div className={`text-center lg:text-left ${className}`}>
        {showTitle && (
          <h3 className="font-bold text-xl mb-6 text-yellow-400">
            Suivez-nous
          </h3>
        )}
        
        {showDescription && (
          <p className="text-white/70 mb-6 text-sm">
            Rejoignez notre communauté
          </p>
        )}
        
        <div className="flex flex-wrap justify-center lg:justify-start gap-3">
          <a 
            href="https://www.facebook.com/loupex.tn/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-200 border border-white/20 hover:border-yellow-400/50"
            aria-label="Facebook"
          >
            <Facebook size={16} className="text-white" />
            <span className="text-white/90 text-sm font-medium">Facebook</span>
          </a>
          
          <a 
            href="https://www.instagram.com/loupex.tn/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-200 border border-white/20 hover:border-yellow-400/50"
            aria-label="Instagram"
          >
            <Instagram size={16} className="text-white" />
            <span className="text-white/90 text-sm font-medium">Instagram</span>
          </a>
          
          <a 
            href="https://www.tiktok.com/@loupex.tn" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-200 border border-white/20 hover:border-yellow-400/50"
            aria-label="TikTok"
          >
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.10z"/>
            </svg>
            <span className="text-white/90 text-sm font-medium">TikTok</span>
          </a>
          
          <a 
            href="https://api.whatsapp.com/send/?phone=21656567787&text&type=phone_number&app_absent=0" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-200 border border-white/20 hover:border-yellow-400/50"
            aria-label="WhatsApp"
          >
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
            </svg>
            <span className="text-white/90 text-sm font-medium">WhatsApp</span>
          </a>
        </div>
        
        {showCopyright && (
          <div className="pt-4 mt-6 border-t border-white/20">
            <p className="text-xs text-white/70 text-center lg:text-left">
              © 2025 <span className="text-yellow-400 font-medium">LOUPEX</span>. Tous droits réservés.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (isFooter) {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        {showTitle && (
          <h3 className="font-bold text-2xl mb-8 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">Suivez-nous</h3>
        )}
        
        {showDescription && (
          <p className="text-gray-300 mb-8 max-w-sm">
            Rejoignez notre communauté et restez connecté avec nos dernières actualités
          </p>
        )}
        
        <div className="grid grid-cols-2 gap-6 w-full max-w-sm">
          <a 
            href="https://www.facebook.com/loupex.tn/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="group flex flex-col items-center p-6 bg-black/60 hover:bg-black/80 rounded-xl transition-all duration-500 hover:scale-105 border border-yellow-500/30 hover:border-yellow-400/60 backdrop-blur-sm hover:shadow-2xl hover:shadow-blue-500/20"
            aria-label="Facebook"
          >
            <Facebook size={40} className="text-blue-400 group-hover:text-blue-300 mb-3 transition-colors duration-300" />
            <span className="font-medium group-hover:text-yellow-300 transition-colors duration-300">Facebook</span>
          </a>
          
          <a 
            href="https://www.instagram.com/loupex.tn/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="group flex flex-col items-center p-6 bg-black/60 hover:bg-black/80 rounded-xl transition-all duration-500 hover:scale-105 border border-yellow-500/30 hover:border-yellow-400/60 backdrop-blur-sm hover:shadow-2xl hover:shadow-pink-500/20"
            aria-label="Instagram"
          >
            <Instagram size={40} className="text-pink-400 group-hover:text-pink-300 mb-3 transition-colors duration-300" />
            <span className="font-medium group-hover:text-yellow-300 transition-colors duration-300">Instagram</span>
          </a>
          
          <a 
            href="https://www.tiktok.com/@loupex.tn" 
            target="_blank" 
            rel="noopener noreferrer"
            className="group flex flex-col items-center p-6 bg-black/60 hover:bg-black/80 rounded-xl transition-all duration-500 hover:scale-105 border border-yellow-500/30 hover:border-yellow-400/60 backdrop-blur-sm hover:shadow-2xl hover:shadow-blue-400/20"
            aria-label="TikTok"
          >
            <svg className="w-10 h-10 text-blue-400 group-hover:text-blue-300 mb-3 transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.10z"/>
            </svg>
            <span className="font-medium group-hover:text-yellow-300 transition-colors duration-300">TikTok</span>
          </a>
          
          <a 
            href="https://api.whatsapp.com/send/?phone=21656567787&text&type=phone_number&app_absent=0" 
            target="_blank" 
            rel="noopener noreferrer"
            className="group flex flex-col items-center p-6 bg-black/60 hover:bg-black/80 rounded-xl transition-all duration-500 hover:scale-105 border border-yellow-500/30 hover:border-yellow-400/60 backdrop-blur-sm hover:shadow-2xl hover:shadow-green-500/20"
            aria-label="WhatsApp"
          >
            <svg className="w-10 h-10 text-green-400 group-hover:text-green-300 mb-3 transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
            </svg>
            <span className="font-medium group-hover:text-yellow-300 transition-colors duration-300">WhatsApp</span>
          </a>
        </div>
      </div>
    );
  }

  // Version mobile (existante)
  return (
    <div className={className}>
      {showTitle && (
        <h3 className="text-sm font-semibold text-yellow-400 mb-6 tracking-wide uppercase text-center">
          Suivez-nous
        </h3>
      )}
      
      <div className="flex items-center justify-center gap-4">
        <a 
          href="https://www.facebook.com/loupex.tn/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="group p-3 bg-black rounded-xl hover:bg-gray-900 transition-all duration-200 ease-in-out shadow-lg hover:shadow-xl border border-yellow-500/30 hover:border-yellow-400/60"
          aria-label="Facebook"
        >
          <Facebook size={20} className="text-white group-hover:scale-110 transition-transform duration-200" />
        </a>
        
        <a 
          href="https://www.instagram.com/loupex.tn/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="group p-3 bg-black rounded-xl hover:bg-gray-900 transition-all duration-200 ease-in-out shadow-lg hover:shadow-xl border border-yellow-500/30 hover:border-yellow-400/60"
          aria-label="Instagram"
        >
          <Instagram size={20} className="text-white group-hover:scale-110 transition-transform duration-200" />
        </a>
        
        <a 
          href="https://www.tiktok.com/@loupex.tn" 
          target="_blank" 
          rel="noopener noreferrer"
          className="group p-3 bg-black rounded-xl hover:bg-gray-900 transition-all duration-200 ease-in-out shadow-lg hover:shadow-xl border border-yellow-500/30 hover:border-yellow-400/60"
          aria-label="TikTok"
        >
          <svg className="w-5 h-5 text-white group-hover:scale-110 transition-transform duration-200" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.10z"/>
          </svg>
        </a>
        
        <a 
          href="https://api.whatsapp.com/send/?phone=21656567787&text&type=phone_number&app_absent=0" 
          target="_blank" 
          rel="noopener noreferrer"
          className="group p-3 bg-black rounded-xl hover:bg-gray-900 transition-all duration-200 ease-in-out shadow-lg hover:shadow-xl border border-yellow-500/30 hover:border-yellow-400/60"
          aria-label="WhatsApp"
        >
          <svg className="w-5 h-5 text-white group-hover:scale-110 transition-transform duration-200" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
          </svg>
        </a>
      </div>
      
      {showCopyright && (
        <div className="pt-3 border-t border-yellow-500/30 mt-4">
          <p className="text-xs text-gray-300 text-center leading-relaxed">
            © 2025 <span className="text-yellow-400">LOUPEX</span>. Tous droits réservés.
          </p>
        </div>
      )}
    </div>
  );
}
