import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { ALL_SIZES, type SizeCode } from '../data/products';

export interface ClientProfile {
  memberId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  usualSize: SizeCode;
  stylePreference: string;
  newsletter: boolean;
  registeredAt: string;
}

interface RegistrationSectionProps {
  existingProfile: ClientProfile | null;
  onRegister: (profile: ClientProfile) => void;
  onResetProfile: () => void;
}

const STYLE_PREFERENCES = ['Minimaliste', 'Tailleur', 'Soirée', 'Essentiels'];

export function RegistrationSection({
  existingProfile,
  onRegister,
  onResetProfile,
}: RegistrationSectionProps) {
  const [firstName, setFirstName] = useState(existingProfile?.firstName ?? '');
  const [lastName, setLastName] = useState(existingProfile?.lastName ?? '');
  const [email, setEmail] = useState(existingProfile?.email ?? '');
  const [phone, setPhone] = useState(existingProfile?.phone ?? '');
  const [usualSize, setUsualSize] = useState<SizeCode>(existingProfile?.usualSize ?? 'S');
  const [stylePreference, setStylePreference] = useState(
    existingProfile?.stylePreference ?? 'Minimaliste',
  );
  const [newsletter, setNewsletter] = useState(existingProfile?.newsletter ?? true);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!firstName.trim() || !lastName.trim()) {
      setError('Veuillez indiquer votre prénom et votre nom.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    setError('');
    const profile: ClientProfile = {
      memberId: existingProfile?.memberId ?? `CL-${Math.floor(10000 + Math.random() * 89999)}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      usualSize,
      stylePreference,
      newsletter,
      registeredAt: new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
    };
    onRegister(profile);
  };

  return (
    <section
      id="inscription"
      aria-labelledby="inscription-title"
      className="bg-[#000000] border-y border-white/12"
    >
      <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-[12px] tracking-[0.08em] text-[#A3A09A]">Inscription client</p>
          <h2
            id="inscription-title"
            className="font-display text-4xl md:text-5xl font-medium text-[#F5F3EF] leading-[1.08] text-balance"
          >
            Rejoignez le cercle privé Maison Véra.
          </h2>
          <p className="text-[15px] text-[#A3A09A] leading-relaxed max-w-md">
            Créez votre profil cliente pour enregistrer votre taille habituelle, suivre vos
            commandes directes et accéder en avant-première à nos éditions limitées.
          </p>

          <ul className="space-y-3 pt-4 border-t border-white/10 text-[14px] text-[#CFCBC4]">
            <li className="flex items-baseline gap-3">
              <span className="text-[12px] text-[#A3A09A] tabular-nums">01.</span>
              <span>Commande directe pré-remplie à chaque visite</span>
            </li>
            <li className="flex items-baseline gap-3">
              <span className="text-[12px] text-[#A3A09A] tabular-nums">02.</span>
              <span>Invitation aux ventes privées saisonnières</span>
            </li>
            <li className="flex items-baseline gap-3">
              <span className="text-[12px] text-[#A3A09A] tabular-nums">03.</span>
              <span>Retouches ourlet offertes sur l’ensemble des pantalons</span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          {existingProfile ? (
            <div className="border border-white/15 bg-[#0A0A0A] p-8 md:p-10 space-y-6 animate-fade-in">
              <div className="flex items-center gap-2 text-[13px] text-[#F5F3EF]">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Inscription confirmée · Compte {existingProfile.memberId}</span>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-3xl text-[#F5F3EF]">
                  Bienvenue, {existingProfile.firstName} {existingProfile.lastName}
                </h3>
                <p className="text-[14px] text-[#A3A09A] leading-relaxed">
                  Votre fiche cliente est enregistrée. Vos coordonnées seront automatiquement
                  proposées lors de votre prochaine commande directe.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-white/10 text-[13px]">
                <div>
                  <span className="block text-[#A3A09A] mb-0.5">Adresse e-mail</span>
                  <span className="text-[#F5F3EF]">{existingProfile.email}</span>
                </div>
                <div>
                  <span className="block text-[#A3A09A] mb-0.5">Taille habituelle</span>
                  <span className="text-[#F5F3EF] tabular-nums">{existingProfile.usualSize}</span>
                </div>
                <div>
                  <span className="block text-[#A3A09A] mb-0.5">Vestiaire préféré</span>
                  <span className="text-[#F5F3EF]">{existingProfile.stylePreference}</span>
                </div>
                <div>
                  <span className="block text-[#A3A09A] mb-0.5">Date d’inscription</span>
                  <span className="text-[#F5F3EF]">{existingProfile.registeredAt}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onResetProfile}
                className="min-h-[42px] px-5 border border-white/20 text-[13px] text-[#F5F3EF] hover:border-[#F5F3EF] transition-colors cursor-pointer"
              >
                Modifier mes informations
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-white/12 bg-[#0A0A0A] p-6 sm:p-8 md:p-10 space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="client-firstname"
                    className="block text-[12px] tracking-[0.04em] text-[#A3A09A] mb-2"
                  >
                    Prénom
                  </label>
                  <input
                    id="client-firstname"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Camille"
                    className="w-full min-h-[46px] px-4 bg-[#000000] border border-white/18 text-[14px] text-[#F5F3EF] placeholder:text-[#66635E] focus:outline-none focus:border-[#F5F3EF] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="client-lastname"
                    className="block text-[12px] tracking-[0.04em] text-[#A3A09A] mb-2"
                  >
                    Nom
                  </label>
                  <input
                    id="client-lastname"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Moreau"
                    className="w-full min-h-[46px] px-4 bg-[#000000] border border-white/18 text-[14px] text-[#F5F3EF] placeholder:text-[#66635E] focus:outline-none focus:border-[#F5F3EF] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="client-email"
                    className="block text-[12px] tracking-[0.04em] text-[#A3A09A] mb-2"
                  >
                    Adresse e-mail
                  </label>
                  <input
                    id="client-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="camille.moreau@exemple.fr"
                    className="w-full min-h-[46px] px-4 bg-[#000000] border border-white/18 text-[14px] text-[#F5F3EF] placeholder:text-[#66635E] focus:outline-none focus:border-[#F5F3EF] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="client-phone"
                    className="block text-[12px] tracking-[0.04em] text-[#A3A09A] mb-2"
                  >
                    Téléphone (optionnel)
                  </label>
                  <input
                    id="client-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+33 6 00 00 00 00"
                    className="w-full min-h-[46px] px-4 bg-[#000000] border border-white/18 text-[14px] text-[#F5F3EF] placeholder:text-[#66635E] focus:outline-none focus:border-[#F5F3EF] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <span className="block text-[12px] tracking-[0.04em] text-[#A3A09A] mb-2">
                    Taille habituelle
                  </span>
                  <div className="grid grid-cols-5 gap-1.5">
                    {ALL_SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setUsualSize(size)}
                        className={`min-h-[44px] text-[12px] font-medium border transition-colors cursor-pointer ${
                          usualSize === size
                            ? 'bg-[#F5F3EF] text-[#0A0A0A] border-[#F5F3EF]'
                            : 'bg-[#000000] text-[#E5E2DC] border-white/18 hover:border-[#F5F3EF]/60'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="client-style"
                    className="block text-[12px] tracking-[0.04em] text-[#A3A09A] mb-2"
                  >
                    Silhouette privilégiée
                  </label>
                  <select
                    id="client-style"
                    value={stylePreference}
                    onChange={(e) => setStylePreference(e.target.value)}
                    className="w-full min-h-[44px] px-4 bg-[#000000] border border-white/18 text-[14px] text-[#F5F3EF] focus:outline-none focus:border-[#F5F3EF] transition-colors"
                  >
                    {STYLE_PREFERENCES.map((style) => (
                      <option key={style} value={style} className="bg-[#0A0A0A] text-[#F5F3EF]">
                        {style}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={newsletter}
                  onChange={(e) => setNewsletter(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#F5F3EF] bg-[#000000] border border-white/30"
                />
                <span className="text-[13px] text-[#A3A09A] leading-relaxed">
                  Je souhaite recevoir les invitations aux ventes privées et les lancements de la
                  maison. Désinscription possible à tout moment.
                </span>
              </label>

              {error && (
                <p role="alert" className="text-[13px] text-[#E6B8B8]">
                  {error}
                </p>
              )}

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  className="min-h-[46px] px-8 bg-[#F5F3EF] text-[#0A0A0A] text-[13px] font-medium tracking-[0.04em] hover:bg-[#E5E2DC] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F3EF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
                >
                  Valider mon inscription
                </button>
                <span className="text-[12px] text-[#8C8881]">
                  Données enregistrées localement sur votre navigateur.
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
