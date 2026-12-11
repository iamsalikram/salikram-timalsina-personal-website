import { useEffect } from 'react';
import { ArrowRight, Compass, FileText, PenTool, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';
import { SectionHeading } from '../../components/Brand/DecorativeAccents';
import { PageHero } from '../../components/Hero/PageHero';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';

export function AboutPage() {
  const { publicBundle } = useCms();
  const page = publicBundle.pages.find((p) => p.systemKey === 'about');
  const about = publicBundle.aboutContent;

  useEffect(() => {
    if (page?.seo.title) document.title = page.seo.title;
    if (page?.seo.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', page.seo.description);
    }
  }, [page]);

  const renderIcon = (icon: 'pen' | 'video' | 'file' | 'compass') => {
    switch (icon) {
      case 'pen':
        return <PenTool className="w-5 h-5" />;
      case 'video':
        return <Video className="w-5 h-5" />;
      case 'file':
        return <FileText className="w-5 h-5" />;
      case 'compass':
        return <Compass className="w-5 h-5" />;
    }
  };

  const extraSections = (page?.sections || [])
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHero
        title={page?.hero.title || 'About Me'}
        subtitle={page?.hero.subtitle || 'WRITER • CREATOR • EXPLORER'}
        quote={page?.hero.quote || 'Turning ideas into stories and adventures into memories.'}
        image={page?.hero.image || '/images/hero-about-right.png'}
        imageAlt={page?.hero.imageAlt || 'Salikram Timalsina sitting against Himalayan mountain peaks'}
        textAlign={page?.hero.textAlign}
        imagePosition={page?.hero.imagePosition}
      />

      {/* Section: Who Am I? */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7">
            <SectionHeading title={about.whoAmIHeading || 'Who Am I?'} />
            <p className="text-base sm:text-[17px] text-[#172B4D] dark:text-[#CBD9F2] leading-relaxed">
              {about.whoAmIParagraph1}
            </p>
            <p className="mt-4 text-sm sm:text-base text-[#4A5E7E] dark:text-[#9CB3D9] leading-relaxed">
              {about.whoAmIParagraph2}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to={about.primaryBtnUrl || '/articles'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-sm font-semibold shadow-sm transition-colors"
              >
                <span>{about.primaryBtnLabel || 'Read My Articles'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={about.secondaryBtnUrl || '/contact'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#DCE8FB] dark:border-[#24447A] bg-white dark:bg-[#0A1A36] hover:border-[#0878F9] text-[#071A3A] dark:text-white text-sm font-semibold transition-colors"
              >
                <span>{about.secondaryBtnLabel || 'Get in Touch'}</span>
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 flex justify-center md:justify-end">
            <div className="w-full max-w-[400px] p-1.5 rounded-2xl bg-white dark:bg-[#0A1A36] border-2 border-[#BBD6FC] dark:border-[#1E4380] shadow-lg shadow-[#0878F9]/15">
              <div className="aspect-[16/10] w-full rounded-xl overflow-hidden">
                <SafeImage
                  src={about.portraitImage}
                  alt={about.portraitImageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: What I Do? */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-14">
        <SectionHeading title={about.whatIDoHeading || 'What I Do?'} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {about.whatIDoItems.map((item) => (
            <Link
              key={item.id}
              to={item.route}
              className="group bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-6 text-center shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#0878F9]/60 transition-all duration-200 flex flex-col items-center"
            >
              <div className="w-12 h-12 rounded-xl bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] dark:text-[#63AAFF] flex items-center justify-center mb-3.5 group-hover:bg-[#0878F9] group-hover:text-white transition-colors">
                {renderIcon(item.icon)}
              </div>
              <h3 className="text-base font-bold text-[#071A3A] dark:text-white">{item.title}</h3>
              <p className="mt-1 text-sm text-[#516382] dark:text-[#96AED6]">{item.subtitle}</p>
            </Link>
          ))}
        </div>
      </section>

      {extraSections.map((sec) => (
        <CmsSectionRenderer key={sec.id} section={sec} />
      ))}
    </div>
  );
}
