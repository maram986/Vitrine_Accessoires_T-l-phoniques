import Link from 'next/link';
import { Smartphone, Mail, Phone, MapPin, Instagram, Twitter, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0d0d0d] border-t border-white/5 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary-500 rounded-xl flex items-center justify-center">
                <Smartphone size={18} className="text-white" />
              </div>
              <span className="font-display font-bold text-xl text-white">
                Phone<span className="text-primary-500">Zone</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">
              Votre destination premium pour tous vos accessoires téléphoniques de qualité supérieure.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-gray-500 hover:text-primary-500 hover:bg-primary-500/10 transition-all">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Boutique</h4>
            <ul className="space-y-3">
              {[['Tous les produits', '/products'], ['Coques & Housses', '/products?category=1'], ['Chargeurs', '/products?category=2'], ['Écouteurs', '/products?category=3']].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-gray-500 hover:text-primary-400 text-sm transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-white mb-4">Mon Compte</h4>
            <ul className="space-y-3">
              {[['Connexion', '/auth/login'], ['S\'inscrire', '/auth/register'], ['Mes Commandes', '/orders'], ['Mon Profil', '/account']].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-gray-500 hover:text-primary-400 text-sm transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-gray-500 text-sm">
                <MapPin size={14} className="text-primary-500 shrink-0" />
                Avenue Habib Bourguiba, Tunis
              </li>
              <li className="flex items-center gap-3 text-gray-500 text-sm">
                <Phone size={14} className="text-primary-500 shrink-0" />
                +216 71 123 456
              </li>
              <li className="flex items-center gap-3 text-gray-500 text-sm">
                <Mail size={14} className="text-primary-500 shrink-0" />
                contact@phonezone.tn
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-sm">© 2024 PhoneZone. Tous droits réservés.</p>
          <p className="text-gray-700 text-xs">Fait avec ❤️ en Tunisie</p>
        </div>
      </div>
    </footer>
  );
}
