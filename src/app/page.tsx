
import { getCarouselItems, getEquipment } from '@/app/actions';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { HomepageContent } from '@/components/homepage-content';


export default async function Home() {
  const carouselItems = await getCarouselItems();
  const equipmentList = await getEquipment();

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <HomepageContent carouselItems={carouselItems} equipmentList={equipmentList} />
      <Footer />
    </div>
  );
}
