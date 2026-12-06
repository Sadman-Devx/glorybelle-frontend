import { companyDetails, type SiteSettingsData } from '@/lib/siteContent';
import { SITE_NAME } from '@/lib/siteConfig';

/** Who sells: whatever company details have been entered, plus the contacts. */
export default function SellerDetails({ settings }: { settings: SiteSettingsData }) {
  const details = companyDetails(settings);
  return (
    <ul>
      {!settings.legal_name && <li><strong>{SITE_NAME}</strong></li>}
      {details.map((item) => (
        <li key={item.key}>{item.label}: <strong>{item.value}</strong></li>
      ))}
      <li>Email: <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></li>
      <li>Telefono: {settings.contact_phone}</li>
      {settings.return_address && <li>Indirizzo per i resi: {settings.return_address}</li>}
    </ul>
  );
}
