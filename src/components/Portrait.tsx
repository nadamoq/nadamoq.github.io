import { useLanguage } from '../i18n';

/** My photo in an arched frame, with a soft hijab-colored shape set off behind it */
export default function Portrait({ className = '' }: { className?: string }) {
  const { t } = useLanguage();
  return (
    <div className={`relative ${className}`}>
      <span aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-full rounded-b-[24px] bg-sand/45" />
      <img
        src="/nada.webp"
        alt={t.name}
        width={800}
        height={800}
        className="relative aspect-[4/5] w-full rounded-t-full rounded-b-[24px] border-4 border-white object-cover object-[45%_top] shadow-[0_18px_40px_-14px_rgba(21,35,107,0.45)]"
      />
    </div>
  );
}
