import { useEffect } from "react";
import ForbesShell from "../components/ForbesShell";

function SEO({ title, description, url }: { title: string, description: string, url: string }) {
  useEffect(() => {
    document.title = title;
    const setMeta = (name: string, content: string, attr = 'name') => {
      let meta = document.querySelector(`meta[${attr}="${name}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    setMeta('description', description);
    setMeta('robots', 'index, follow');
    setMeta('og:title', title, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:url', url, 'property');
    
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

  }, [title, description, url]);
  return null;
}

export function StaticPage({ title, children }: { title: string, children: React.ReactNode }) {
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const metaDesc = `FORBES50 � ${title}`;
  return (
    <ForbesShell>
      <SEO title={`FORBES50 � ${title}`} description={metaDesc} url={url} />
      <main className="container-narrow" style={{ paddingTop: '80px', paddingBottom: '120px' }}>
        <h1 style={{ fontSize: '3rem', fontFamily: 'var(--font-serif)', marginBottom: '40px', lineHeight: 1.1 }}>{title}</h1>
        <div className="article-body" style={{ maxWidth: '680px', fontSize: '1.125rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
          {children}
        </div>
      </main>
    </ForbesShell>
  );
}

export const AboutPage = () => (
  <StaticPage title="About FORBES50">
    <p>FORBES50 is an international business and media publication covering business, innovation, leadership, money, technology, lifestyle and influential people.</p>
    <p>Our editorial team provides independent reporting and sharp analysis for the people building what comes next.</p>
  </StaticPage>
);

export const PrivacyPage = () => (
  <StaticPage title="Privacy Policy">
    <p>This Privacy Policy explains how FORBES50 collects, uses, and discloses information about you.</p>
    <h2>Information Collected</h2>
    <p>We collect information you provide directly to us, such as when you create an account, subscribe to our newsletters, or communicate with us.</p>
    <h2>Cookies and Analytics</h2>
    <p>We use cookies and similar tracking technologies to analyze trends, administer the website, track users' movements around the website, and to gather demographic information about our user base as a whole.</p>
    <h2>Data Retention and Security</h2>
    <p>We retain your information for as long as your account is active or as needed to provide you services. We implement reasonable security measures to protect your information.</p>
    <h2>User Rights</h2>
    <p>You have the right to access, update, or delete your personal information. For inquiries, please use our contact page.</p>
  </StaticPage>
);

export const TermsPage = () => (
  <StaticPage title="Terms of Use">
    <p>Welcome to FORBES50. By accessing our website, you agree to these Terms of Use.</p>
    <h2>Acceptable Use</h2>
    <p>You agree not to use the site for any unlawful purpose or in any way that interrupts, damages, or impairs the service.</p>
    <h2>Intellectual Property</h2>
    <p>All editorial content, design, and graphics on this site are protected by applicable intellectual property laws.</p>
    <h2>Disclaimers and Limitation of Liability</h2>
    <p>The information provided on FORBES50 is for general informational purposes only. We make no warranties about the completeness or accuracy of this information.</p>
    <h2>Changes to Terms</h2>
    <p>We may update these terms occasionally. Continued use of the site constitutes acceptance of the modified terms.</p>
  </StaticPage>
);

export const ContactPage = () => (
  <StaticPage title="Contact FORBES50">
    <h2>General Inquiries</h2>
    <p>For general questions about FORBES50, please use our contact form which is currently being configured.</p>
    <h2>Editorial Inquiries</h2>
    <p>To reach our newsroom or pitch a story, contact our editorial desk.</p>
    <h2>Corrections</h2>
    <p>If you spot an error in our reporting, please reach out so we can review and correct it.</p>
    <h2>Licensing and Permissions</h2>
    <p>For content licensing inquiries, see our Content License page.</p>
    <h2>Technical Issues</h2>
    <p>If you are experiencing issues with the website or your account, please let our support team know.</p>
  </StaticPage>
);

export const CareersPage = () => (
  <StaticPage title="Careers">
    <p>Join the team building the next generation of business media.</p>
    <h2>Open Positions</h2>
    <p>No current openings are listed at this time.</p>
  </StaticPage>
);

export const AccessibilityPage = () => (
  <StaticPage title="Accessibility">
    <p>FORBES50 is committed to ensuring digital accessibility for people with disabilities. We are continually improving the user experience for everyone and applying the relevant accessibility standards.</p>
    <h2>Our Approach</h2>
    <p>We strive to implement semantic HTML, keyboard navigation support, appropriate contrast ratios, and screen reader compatibility across our platform.</p>
    <h2>Feedback</h2>
    <p>We welcome your feedback on the accessibility of FORBES50. If you encounter accessibility barriers, please contact us.</p>
  </StaticPage>
);

export const NewsroomPage = () => (
  <StaticPage title="Newsroom">
    <p>The FORBES50 Newsroom is dedicated to independent reporting on business, innovation, and leadership.</p>
    <h2>Editorial Focus</h2>
    <p>We cover the companies, people, and ideas shaping the future of the global economy.</p>
    <h2>Press and Media Inquiries</h2>
    <p>For press inquiries regarding our coverage or to speak with our journalists, please contact our general desk.</p>
  </StaticPage>
);

export const CorrectionsPage = () => (
  <StaticPage title="Corrections">
    <p>FORBES50 is committed to accuracy, transparency, and accountability in our journalism.</p>
    <h2>Our Policy</h2>
    <p>When we make a factual error, we will correct it promptly and transparently. We append correction notes to articles when substantive errors regarding facts, attribution, or images are updated.</p>
    <h2>Report an Error</h2>
    <p>Readers who spot an error are encouraged to report it via our Contact page so our editorial team can review it immediately.</p>
  </StaticPage>
);

export const ContentLicensePage = () => (
  <StaticPage title="Content License">
    <p>This page outlines the licensing and permissions policy for FORBES50 content.</p>
    <h2>Content Usage</h2>
    <p>All original editorial content, articles, and proprietary media published on FORBES50 are protected by copyright. Unauthorized reproduction, distribution, or commercial use without explicit permission is prohibited.</p>
    <h2>Requesting Permissions</h2>
    <p>If you wish to syndicate, republish, or license our reporting, please contact us for authorization. We evaluate licensing requests on a case-by-case basis.</p>
  </StaticPage>
);


export const EditorialStandardsPage = () => (
  <StaticPage title="Editorial Standards">
    <p>FORBES50 maintains strict editorial guidelines to ensure accuracy, fairness, and independence.</p>
    <h2>Accuracy and Verification</h2>
    <p>Our journalists are required to verify all claims and assertions of fact. We do not publish unverified rumors.</p>
    <h2>Corrections Policy</h2>
    <p>When an error occurs, we correct it promptly and note the change at the bottom of the article.</p>
    <h2>Independence</h2>
    <p>Our newsroom operates independently from our commercial and advertising departments.</p>
  </StaticPage>
);

export const NewslettersPage = () => (
  <StaticPage title="Newsletters">
    <p>Get the latest Forbes50 reporting delivered directly to your inbox.</p>
    <h2>The Forbes50 Brief</h2>
    <p>Our flagship newsletter covering business, markets, and technology twice a week.</p>
    <div style={{ marginTop: '24px', padding: '24px', border: '1px solid var(--border)', background: 'var(--bg-subtle)' }}>
      <h3>Subscribe to The Brief</h3>
      <p style={{ marginBottom: '16px' }}>Sign up is currently being migrated to our new subscription platform.</p>
      <input type="email" placeholder="Email address" disabled style={{ padding: '12px', width: '100%', maxWidth: '300px', marginRight: '8px' }} />
      <button disabled className="button button--dark">Subscribe</button>
    </div>
  </StaticPage>
);
