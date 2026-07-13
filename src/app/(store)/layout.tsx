import { PromoTicker } from "@/components/store/PromoTicker";
import { SiteHeader } from "@/components/store/SiteHeader";
import { SiteFooter } from "@/components/store/SiteFooter";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PromoTicker />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
