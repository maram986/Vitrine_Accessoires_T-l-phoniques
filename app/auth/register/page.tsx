'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, User, Phone, MapPin, Smartphone, ArrowRight } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { AuthResponse } from '@/types';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const { fetchCart } = useCartStore();
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '', phone: '', address: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Les mots de passe ne correspondent pas'); return; }
    if (form.password.length < 6) { toast.error('Mot de passe trop court (6 caractères min)'); return; }
    setLoading(true);
    try {
      const res = await authApi.register({
        firstName: form.firstName, lastName: form.lastName, email: form.email,
        password: form.password, phone: form.phone, address: form.address,
      });
      const data: AuthResponse = res.data;
      setUser({ id: data.id, email: data.email, firstName: data.firstName, lastName: data.lastName, role: data.role as 'CUSTOMER' | 'ADMIN', token: data.token });
      await fetchCart();
      toast.success('Compte créé avec succès !');
      router.push('/');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la création du compte');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ icon: Icon, label, name, type = 'text', placeholder, required = false }: any) => (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <Icon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
        <input type={type} className="input-field pl-11" placeholder={placeholder}
          value={(form as any)[name]} onChange={e => set(name, e.target.value)} required={required} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-16 flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-lg">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
              <Smartphone size={20} className="text-white" />
            </div>
            <span className="font-display font-bold text-2xl text-white">Phone<span className="text-primary-500">Zone</span></span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-white mb-2">Créer un compte</h1>
          <p className="text-gray-500">Rejoignez la communauté PhoneZone</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field icon={User} label="Prénom" name="firstName" placeholder="Ali" required />
              <Field icon={User} label="Nom" name="lastName" placeholder="Ben Salah" required />
            </div>
            <Field icon={Mail} label="Email" name="email" type="email" placeholder="votre@email.com" required />
            <Field icon={Phone} label="Téléphone" name="phone" type="tel" placeholder="+216 XX XXX XXX" required />
            <Field icon={MapPin} label="Adresse (optionnel)" name="address" placeholder="Votre adresse de livraison" />

            <div>
              <label className="label">Mot de passe</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type={showPwd ? 'text' : 'password'} className="input-field pl-11 pr-11"
                  placeholder="6 caractères minimum" value={form.password}
                  onChange={e => set('password', e.target.value)} required />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="label">Confirmer le mot de passe</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type={showPwd ? 'text' : 'password'} className="input-field pl-11"
                  placeholder="Répétez le mot de passe" value={form.confirmPassword}
                  onChange={e => set('confirmPassword', e.target.value)} required />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3.5 mt-2">
              {loading
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <> Créer mon compte <ArrowRight size={18} /></>}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-500 text-sm mt-6">
          Déjà un compte ?{' '}
          <Link href="/auth/login" className="text-primary-400 hover:text-primary-300 font-medium">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
