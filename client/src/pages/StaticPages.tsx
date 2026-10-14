import { useEffect } from "react";
import ForbesShell from "../components/ForbesShell";

// ─── SEO helper ──────────────────────────────────────────────────────────────

interface SEOProps {
  title: string;
  description: string;
  url: string;
  jsonLd?: Record<string, unknown>;
}

function SEO({ title, description, url, jsonLd }: SEOProps) {
  useEffect(() => {
    document.title = title;

    const setMeta = (name: string, content: string, attr = "name") => {
      let meta = document.querySelector(`meta[${attr}="${name}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, name);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    setMeta("description", description);
    setMeta("robots", "index, follow");
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:url", url, "property");
    setMeta("og:type", "website", "property");

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", url);

    // Inject page-level WebPage JSON-LD
    const schemaId = "static-page-jsonld";
    let existing = document.getElementById(schemaId);
    if (!existing) {
      existing = document.createElement("script");
      existing.id = schemaId;
      existing.setAttribute("type", "application/ld+json");
      document.head.appendChild(existing);
    }
    const schema = jsonLd ?? {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      description: description,
      url: url,
      isPartOf: {
        "@type": "WebSite",
        name: "FORBES50",
        url: "https://www.forbes50.com",
      },
      publisher: {
        "@type": "Organization",
        name: "FORBES50",
        url: "https://www.forbes50.com",
        logo: {
          "@type": "ImageObject",
          url: "https://www.forbes50.com/favicon.jpg",
        },
      },
    };
    existing.textContent = JSON.stringify(schema);
  }, [title, description, url, jsonLd]);

  return null;
}

// ─── Shell wrapper ────────────────────────────────────────────────────────────

export function StaticPage({
  title,
  description,
  children,
  jsonLd,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  jsonLd?: Record<string, unknown>;
}) {
  const url =
    typeof window !== "undefined"
      ? `https://www.forbes50.com${window.location.pathname}`
      : "";
  const metaDesc = description ?? `FORBES50 — ${title}`;

  return (
    <ForbesShell>
      <SEO
        title={`${title} — FORBES50`}
        description={metaDesc}
        url={url}
        jsonLd={jsonLd}
      />
      <main
        className="container-narrow"
        style={{ paddingTop: "80px", paddingBottom: "120px" }}
      >
        <h1
          style={{
            fontSize: "clamp(2rem, 4vw, 3rem)",
            fontFamily: "var(--font-serif)",
            marginBottom: "40px",
            lineHeight: 1.1,
          }}
        >
          {title}
        </h1>
        <div
          className="article-body"
          style={{
            maxWidth: "680px",
            fontSize: "1.125rem",
            lineHeight: 1.7,
            color: "var(--text-secondary)",
          }}
        >
          {children}
        </div>
      </main>
    </ForbesShell>
  );
}

// ─── About ────────────────────────────────────────────────────────────────────

export const AboutPage = () => (
  <StaticPage
    title="About FORBES50"
    description="FORBES50 is an international business and media publication covering business, innovation, leadership, and the people shaping the global economy."
  >
    <p>
      FORBES50 is an international business and media publication. We cover the
      companies, people, and ideas shaping the global economy — with independent
      reporting and sharp editorial analysis for the people building what comes
      next.
    </p>

    <h2>Our Mission &amp; Editorial Focus</h2>
    <p>
      We believe that accurate, rigorous journalism about business and
      innovation serves the public interest. FORBES50 is committed to editorial
      independence: our newsroom operates separately from our commercial,
      licensing, and advertising operations.
    </p>
    <p>
      Our core editorial focus spans entrepreneurship, emerging technologies,
      artificial intelligence, financial markets, leadership, and the next
      generation of global builders and innovators.
    </p>

    <h2>Publisher &amp; Operating Entity</h2>
    <p>
      The publication is operated independently at the canonical domain{" "}
      <strong>forbes50.com</strong>.
    </p>
    <p>
      Formal corporate entity registration filings and publisher entity details
      are maintained under verified corporate records. For comprehensive corporate
      disclosures, see our <a href="/corporate">Corporate Information</a> page.
    </p>

    <h2>Licensing &amp; Trademark Disclosures</h2>
    <p>
      FORBES50 publishes original journalism and commentary. Content, trademarks,
      brand names, and assets appearing on this publication are used under applicable
      statutory rights, independent publishing standards, or respective licensing
      arrangements.
    </p>
    <p>
      FORBES50 does not assert ownership over third-party trademarks or proprietary
      brand marks referenced in news reporting. Third-party names, logos, and marks
      remain the intellectual property of their respective rights holders.
      For complete details on content permissions, syndication requests, and trademark
      guidelines, visit our dedicated <a href="/license">Licensing &amp; Permissions</a> page.
    </p>

    <h2>Editorial Standards &amp; Accountability</h2>
    <p>
      Our newsroom adheres to verified fact-checking methodologies, transparent
      source attribution, and rapid error correction. We do not publish
      unsubstantiated claims or AI-generated material without human editorial review.
    </p>
    <ul>
      <li><a href="/editorial-standards">Editorial Standards &amp; Principles</a></li>
      <li><a href="/fact-checking">Fact-Checking Policy</a></li>
      <li><a href="/ethics">Ethics &amp; Conflict of Interest Policy</a></li>
      <li><a href="/corrections">Corrections Policy</a></li>
    </ul>

    <h2>Contact &amp; Rights Enquiries</h2>
    <p>
      For editorial inquiries, tips, corrections, or rights and permissions:
    </p>
    <ul>
      <li>Editorial Desk &amp; Newsroom: <a href="/contact">Contact Page</a></li>
      <li>Permissions &amp; Syndication: <a href="mailto:permissions@forbes50.com">permissions@forbes50.com</a></li>
      <li>Copyright Inquiries: <a href="mailto:copyright@forbes50.com">copyright@forbes50.com</a></li>
    </ul>
  </StaticPage>
);

// ─── Corporate Information ────────────────────────────────────────────────────

export const CorporatePage = () => (
  <StaticPage
    title="Corporate Information"
    description="Corporate ownership, registration, and entity information for FORBES50."
  >
    <p>
      This page will publish the verified corporate registration details,
      ownership structure, legal entity name, and jurisdiction of registration
      for the operating company behind FORBES50.
    </p>

    <div
      style={{
        background: "var(--bg-subtle, #f8f8f6)",
        border: "1px solid var(--border, #e0e0d8)",
        padding: "24px 28px",
        marginTop: "32px",
        marginBottom: "32px",
      }}
    >
      <p
        className="eyebrow"
        style={{ marginBottom: "12px", color: "var(--muted, #888)" }}
      >
        Pending Verification
      </p>
      <p style={{ marginBottom: "8px" }}>
        <strong>Legal entity name:</strong> To be confirmed
      </p>
      <p style={{ marginBottom: "8px" }}>
        <strong>Registration jurisdiction:</strong> To be confirmed
      </p>
      <p style={{ marginBottom: "8px" }}>
        <strong>Company registration number:</strong> To be confirmed
      </p>
      <p style={{ marginBottom: "8px" }}>
        <strong>Operating domain:</strong> forbes50.com
      </p>
      <p style={{ marginBottom: "0" }}>
        <strong>Publication launched:</strong> 2026
      </p>
    </div>

    <h2>Parent Company and Corporate Relationships</h2>
    <p>
      Any corporate relationship between FORBES50 and another entity will be
      disclosed here only when independently verifiable documentary evidence
      exists — such as a publicly filed corporate registration, an official
      announcement on the parent entity's verified domain, or a regulatory
      filing.
    </p>
    <p>
      We do not assert corporate relationships without documented authorization.
      If you are seeking to verify our corporate structure for licensing,
      partnership, or journalistic purposes, please contact us directly.
    </p>

    <h2>Leadership</h2>
    <p>
      The founding team and editorial leadership will be disclosed on this page
      with verifiable professional biographies. We publish only authorized
      information about real individuals.
    </p>

    <h2>Contact for Corporate Inquiries</h2>
    <p>
      For corporate, licensing, or legal inquiries, please use our{" "}
      <a href="/contact">Contact page</a>.
    </p>
  </StaticPage>
);

// ─── Editorial Standards ─────────────────────────────────────────────────────

export const EditorialStandardsPage = () => (
  <StaticPage
    title="Editorial Standards"
    description="FORBES50's editorial standards, verification policies, fact-checking procedures, and journalistic principles."
  >
    <p>
      FORBES50 is committed to accuracy, fairness, and editorial independence.
      The following standards govern how our journalists report, verify,
      edit, and publish.
    </p>

    <h2>Independence</h2>
    <p>
      Our newsroom operates independently from our commercial, advertising, and
      business development functions. Editorial decisions — including what to
      cover, how to frame a story, and which sources to trust — are made solely
      by editorial staff and are never influenced by advertisers, sponsors, or
      commercial partners.
    </p>

    <h2>Accuracy and Verification</h2>
    <p>
      Every factual claim in our reporting must be supported by at least one
      primary source or independently verifiable documentation. We do not
      publish unverified rumors or speculation presented as established fact.
      Statistical claims must be attributed to their original source.
    </p>

    <h2>Sourcing</h2>
    <p>
      We prefer named, on-the-record sources. Anonymous sources are used only
      when a named source would face genuine risk and the information is
      independently verified through a second source or primary documentation.
      We disclose the general basis for anonymous sourcing.
    </p>

    <h2>Corrections Policy</h2>
    <p>
      When we make a factual error, we correct it as quickly as possible and
      append a clearly dated correction note to the original article. We do not
      silently delete or alter published content. Significant errors affecting
      the substance of an article are disclosed in a prominent correction notice.
    </p>
    <p>
      To report an error, visit our <a href="/corrections">Corrections page</a>.
    </p>

    <h2>Conflicts of Interest</h2>
    <p>
      Journalists disclose personal or financial relationships with subjects they
      cover. Staff do not accept gifts, hospitality, or payment from sources.
      Where a potential conflict exists, it is disclosed in the article or the
      journalist is recused from coverage.
    </p>

    <h2>Sponsored Content and Advertising</h2>
    <p>
      Paid or sponsored content is clearly labeled as such and is never
      presented in a way that could be mistaken for independent editorial
      reporting. See our <a href="/advertising">Advertising and Sponsored Content
      Policy</a> for full details.
    </p>

    <h2>AI and Automated Content</h2>
    <p>
      Where AI tools assist in drafting, researching, or summarising content,
      that content is reviewed, fact-checked, and edited by a human journalist
      before publication. We do not publish AI-generated text presented as
      independently verified reporting without editorial review.
    </p>

    <h2>Contact the Editorial Team</h2>
    <p>
      For editorial questions, corrections, or feedback, use our{" "}
      <a href="/contact">Contact page</a>.
    </p>
  </StaticPage>
);

// ─── Fact-Checking Policy ─────────────────────────────────────────────────────

export const FactCheckingPage = () => (
  <StaticPage
    title="Fact-Checking Policy"
    description="How FORBES50 verifies factual claims before and after publication."
  >
    <p>
      Accurate information is the foundation of credible journalism. This page
      describes how FORBES50 verifies facts before publication and responds when
      errors are discovered after publication.
    </p>

    <h2>Pre-Publication Verification</h2>
    <p>
      Before a story is published, the assigning editor reviews the reporter's
      sourcing for every material factual claim. Claims involving numbers,
      dates, legal matters, or statements attributed to named individuals
      require a primary source — an official document, verified public record,
      or direct confirmation from the subject.
    </p>

    <h2>Primary Sources</h2>
    <p>
      Primary sources include: official company filings and regulatory
      disclosures, court records, government publications, peer-reviewed
      research, official statements from verified organizational accounts, and
      direct interviews with named participants. Secondary sources — including
      other news publications — are used to provide context, not as the
      authoritative basis for novel factual claims.
    </p>

    <h2>Numerical and Statistical Claims</h2>
    <p>
      Data must be traced to its original source and cited. We do not republish
      statistics without verifying the methodology behind them. Where data is
      contested or uncertain, we say so explicitly in the article.
    </p>

    <h2>Post-Publication Corrections</h2>
    <p>
      If an error is identified after publication — whether by our staff, a
      reader, or a subject — we correct it promptly. All material corrections
      are appended to the article with the date of correction. We do not delete
      published articles to conceal errors.
    </p>

    <h2>Report an Error</h2>
    <p>
      If you believe a published article contains a factual error, please
      contact us via our <a href="/corrections">Corrections page</a> with
      specific details and, where possible, supporting documentation.
    </p>
  </StaticPage>
);

// ─── Ethics and Conflicts of Interest ────────────────────────────────────────

export const EthicsPage = () => (
  <StaticPage
    title="Ethics and Conflicts of Interest"
    description="FORBES50's code of ethics, conflict-of-interest policies, and commitment to editorial integrity."
  >
    <p>
      Editorial credibility depends on the trust readers place in our
      independence and integrity. This policy governs how FORBES50 staff manage
      personal, financial, and professional relationships that could affect —
      or appear to affect — our reporting.
    </p>

    <h2>Gifts and Hospitality</h2>
    <p>
      Editorial staff do not accept gifts, free travel, hospitality, or any
      item of material value from sources, subjects, or companies we cover.
      Press trips organized by a company are disclosed when used. Free review
      units for product coverage are disclosed in the article.
    </p>

    <h2>Financial Interests</h2>
    <p>
      Journalists do not own securities in companies they are actively covering
      and do not trade on non-public information obtained through reporting.
      Editorial staff disclose significant personal financial interests to their
      editors before accepting an assignment.
    </p>

    <h2>Personal Relationships</h2>
    <p>
      When a journalist has a personal or professional relationship with a
      subject — friendship, family connection, business relationship, or prior
      employer — they disclose this to their editor. The editor decides whether
      the journalist should be recused from coverage or whether a disclosure
      note should be appended to the article.
    </p>

    <h2>Outside Activities</h2>
    <p>
      Staff do not engage in paid consulting, speaking, or advisory roles for
      organizations they cover without editorial approval and disclosure.
    </p>

    <h2>Sponsored Content</h2>
    <p>
      Editorial staff do not produce sponsored or branded content for companies
      in sectors they are assigned to cover independently.
    </p>

    <h2>Social Media</h2>
    <p>
      Staff social media activity should not undermine the publication's
      perceived impartiality, disclose non-public information, or make
      statements that would require a correction if published.
    </p>
  </StaticPage>
);

// ─── Advertising and Sponsored Content Policy ────────────────────────────────

export const AdvertisingPage = () => (
  <StaticPage
    title="Advertising and Sponsored Content"
    description="FORBES50's policy on advertising, sponsored content, and commercial partnerships."
  >
    <p>
      FORBES50 maintains a strict separation between editorial content and
      commercial content. This page explains how advertising and sponsored
      content are managed and labeled on this site.
    </p>

    <h2>Editorial Firewall</h2>
    <p>
      Advertising and sponsorship decisions are made by the commercial team and
      have no influence on editorial coverage. Advertisers do not receive
      advance notice of editorial stories, editorial approval, or any ability
      to shape, approve, or suppress reporting.
    </p>

    <h2>Sponsored Content</h2>
    <p>
      Sponsored articles — content produced in partnership with a commercial
      sponsor — are clearly labeled <strong>"Sponsored"</strong> or{" "}
      <strong>"Partner Content"</strong> at the top of the article and in any
      distribution contexts. Sponsored content is never presented in a way that
      could be confused with independent editorial reporting.
    </p>

    <h2>Native Advertising</h2>
    <p>
      Where native advertising units appear alongside editorial content, they
      are labeled <strong>"Advertisement"</strong> or{" "}
      <strong>"Paid Promotion"</strong>.
    </p>

    <h2>Press Releases and Partner Content</h2>
    <p>
      Content derived primarily from a press release or submitted by an external
      partner is labeled accordingly. It does not carry the same editorial
      verification standard as original journalism.
    </p>

    <h2>Advertising Inquiries</h2>
    <p>
      For advertising, partnership, or sponsorship inquiries, contact us via
      our <a href="/contact">Contact page</a>.
    </p>
  </StaticPage>
);

// ─── Contributor Guidelines ──────────────────────────────────────────────────

export const ContributorsPage = () => (
  <StaticPage
    title="Contributor Guidelines"
    description="How to pitch stories, submit op-eds, and contribute to FORBES50."
  >
    <p>
      FORBES50 accepts pitches from independent journalists, analysts, and
      expert contributors. This page explains what we are looking for and how
      to submit a pitch.
    </p>

    <h2>What We Publish</h2>
    <p>
      We publish original reporting, analysis, and opinion on business,
      entrepreneurship, leadership, technology, markets, and related fields.
      We are particularly interested in stories with a strong reporting base —
      original interviews, primary-source documentation, or data analysis — and
      opinion pieces grounded in genuine expertise.
    </p>

    <h2>What We Do Not Publish</h2>
    <ul style={{ paddingLeft: "24px", lineHeight: "1.8" }}>
      <li>Content that promotes a company, product, or service without disclosure</li>
      <li>AI-generated text presented as original reporting without editorial review</li>
      <li>Press releases republished without original reporting</li>
      <li>Content that makes unverifiable factual claims</li>
      <li>Plagiarised or previously published material</li>
    </ul>

    <h2>Submission Requirements</h2>
    <p>Every pitch must include:</p>
    <ul style={{ paddingLeft: "24px", lineHeight: "1.8" }}>
      <li>Your full name and current professional role</li>
      <li>A link to a verified professional profile or published work</li>
      <li>A clear description of the story, its sources, and its relevance to our readers</li>
      <li>Disclosure of any relevant conflicts of interest</li>
    </ul>

    <h2>How to Submit</h2>
    <p>
      Send pitches to our editorial desk via our{" "}
      <a href="/contact">Contact page</a>, selecting Editorial Inquiry as the
      subject. We respond to all pitches within five business days.
    </p>

    <h2>Verification</h2>
    <p>
      All contributors must be identifiable, real individuals with verifiable
      professional credentials. Anonymous or pseudonymous contributions are not
      accepted. Accepted contributions are edited and fact-checked before
      publication.
    </p>
  </StaticPage>
);

// ─── Privacy Policy ───────────────────────────────────────────────────────────

export const PrivacyPage = () => (
  <StaticPage
    title="Privacy Policy"
    description="How FORBES50 collects, uses, stores, and protects your personal information."
  >
    <p>
      This Privacy Policy explains how FORBES50 ("we", "us", "our") collects,
      uses, and discloses information about you when you use this website.
      By using forbes50.com, you agree to the practices described here.
    </p>
    <p>
      <strong>Last updated:</strong> October 2026
    </p>

    <h2>Information We Collect</h2>
    <p>We collect the following categories of information:</p>
    <ul style={{ paddingLeft: "24px", lineHeight: "1.8" }}>
      <li>
        <strong>Account information:</strong> name and email address when you
        register for an account or subscribe to newsletters.
      </li>
      <li>
        <strong>Usage data:</strong> pages visited, time spent, referral source,
        and device/browser information collected automatically via analytics.
      </li>
      <li>
        <strong>Communications:</strong> messages you send us via contact forms.
      </li>
    </ul>

    <h2>How We Use Your Information</h2>
    <ul style={{ paddingLeft: "24px", lineHeight: "1.8" }}>
      <li>To operate and improve the website</li>
      <li>To deliver newsletters and editorial updates you subscribe to</li>
      <li>To respond to your enquiries</li>
      <li>To maintain site security and prevent fraud</li>
      <li>To comply with legal obligations</li>
    </ul>

    <h2>Cookies and Analytics</h2>
    <p>
      We use cookies and similar tracking technologies to understand how readers
      use the site. Analytics data is aggregated and not used to identify
      individual users. You may disable cookies in your browser settings, though
      some site features may not function correctly.
    </p>

    <h2>Data Sharing</h2>
    <p>
      We do not sell your personal information. We share data only with service
      providers necessary to operate the site (such as cloud hosting and
      analytics providers), when required by law, or with your explicit consent.
    </p>

    <h2>Data Retention</h2>
    <p>
      We retain your account information for as long as your account is active
      or as needed to provide services. Newsletter subscribers can unsubscribe
      at any time using the link in any newsletter.
    </p>

    <h2>Your Rights</h2>
    <p>
      You have the right to access, correct, or delete your personal
      information. To make a request, use our <a href="/contact">Contact page</a>.
    </p>

    <h2>Security</h2>
    <p>
      We implement reasonable technical and organizational measures to protect
      your information against unauthorized access, disclosure, or destruction.
    </p>

    <h2>Changes to This Policy</h2>
    <p>
      We may update this policy from time to time. The date of the most recent
      revision appears at the top of this page.
    </p>
  </StaticPage>
);

// ─── Terms of Use ─────────────────────────────────────────────────────────────

export const TermsPage = () => (
  <StaticPage
    title="Terms of Use"
    description="Terms and conditions governing your use of FORBES50."
  >
    <p>
      By accessing and using forbes50.com, you agree to these Terms of Use.
      If you do not agree, please do not use this site.
    </p>
    <p>
      <strong>Last updated:</strong> October 2026
    </p>

    <h2>Acceptable Use</h2>
    <p>
      You agree not to use this site for any unlawful purpose or in any way
      that interrupts, damages, or impairs our services. You may not scrape,
      reproduce, or redistribute our editorial content without express written
      permission.
    </p>

    <h2>Intellectual Property</h2>
    <p>
      All original editorial content, design, and graphics published on
      FORBES50 are protected by copyright and other applicable intellectual
      property laws. Unauthorized reproduction, redistribution, or commercial
      use is prohibited. See our{" "}
      <a href="/content-license">Content License</a> page for licensing inquiries.
    </p>

    <h2>User Accounts</h2>
    <p>
      If you create an account, you are responsible for maintaining the
      security of your login credentials and for all activity under your
      account.
    </p>

    <h2>Disclaimers</h2>
    <p>
      The information provided on FORBES50 is for general informational purposes
      only. We make no warranties about the completeness, accuracy, or
      fitness for any particular purpose of this information. Nothing on this
      site constitutes financial, legal, or professional advice.
    </p>

    <h2>Limitation of Liability</h2>
    <p>
      To the fullest extent permitted by applicable law, FORBES50 shall not
      be liable for any indirect, incidental, or consequential damages arising
      from your use of this site.
    </p>

    <h2>Changes to Terms</h2>
    <p>
      We may update these Terms from time to time. Continued use of the site
      after changes are published constitutes your acceptance of the revised
      Terms.
    </p>
  </StaticPage>
);

// ─── Contact ──────────────────────────────────────────────────────────────────

export const ContactPage = () => (
  <StaticPage
    title="Contact FORBES50"
    description="How to reach the FORBES50 editorial team, newsroom, and business inquiries."
  >
    <p>
      Use this page to reach the appropriate FORBES50 team. We aim to respond
      to all inquiries within three business days.
    </p>

    <h2>Editorial Inquiries</h2>
    <p>
      To pitch a story, ask a question about our coverage, or reach a
      journalist: please describe your inquiry in detail and identify yourself
      with your full name and professional role.
    </p>

    <h2>Corrections</h2>
    <p>
      If you believe a published article contains a factual error, please
      provide the article URL, the specific claim in question, and — where
      possible — supporting documentation. We review all correction requests
      promptly. See our full{" "}
      <a href="/corrections">Corrections policy</a>.
    </p>

    <h2>Licensing and Permissions</h2>
    <p>
      To request permission to reproduce, syndicate, or license FORBES50
      content, please describe the specific content and the intended use.
      See our <a href="/content-license">Content License</a> page.
    </p>

    <h2>Press and Media Inquiries</h2>
    <p>
      For press inquiries about FORBES50 as an organization, our editorial
      practices, or our coverage: please identify your publication and the
      nature of your inquiry.
    </p>

    <h2>Corporate and Legal Inquiries</h2>
    <p>
      For corporate, partnership, advertising, or legal matters: please include
      your organization name, contact details, and nature of the inquiry.
    </p>

    <h2>Technical Issues</h2>
    <p>
      If you are experiencing a technical problem with the website or your
      account, please describe the issue and include the URL affected.
    </p>
  </StaticPage>
);

// ─── Careers ─────────────────────────────────────────────────────────────────

export const CareersPage = () => (
  <StaticPage
    title="Careers"
    description="Career opportunities at FORBES50."
  >
    <p>
      FORBES50 is building an independent business and media publication.
      We are looking for journalists, editors, and technologists who care about
      original reporting and editorial excellence.
    </p>

    <h2>Open Positions</h2>
    <p>
      No positions are currently listed. Check back for future openings, or
      send a speculative application — including your CV and examples of your
      work — via our <a href="/contact">Contact page</a>.
    </p>
  </StaticPage>
);

// ─── Accessibility ────────────────────────────────────────────────────────────

export const AccessibilityPage = () => (
  <StaticPage
    title="Accessibility"
    description="FORBES50's commitment to digital accessibility and how to report accessibility barriers."
  >
    <p>
      FORBES50 is committed to ensuring this website is accessible to as many
      people as possible, including those with disabilities.
    </p>

    <h2>Our Approach</h2>
    <p>
      We aim to conform to the Web Content Accessibility Guidelines (WCAG) 2.1
      at Level AA. In practice, this means:
    </p>
    <ul style={{ paddingLeft: "24px", lineHeight: "1.8" }}>
      <li>Semantic HTML structure for screen reader compatibility</li>
      <li>Keyboard navigation support throughout the site</li>
      <li>Sufficient colour contrast ratios in text and interactive elements</li>
      <li>Descriptive alt text for meaningful images</li>
      <li>Readable font sizes and scalable text</li>
    </ul>

    <h2>Known Issues</h2>
    <p>
      We are actively working to identify and resolve any remaining
      accessibility gaps. If you encounter a barrier, please let us know.
    </p>

    <h2>Feedback</h2>
    <p>
      To report an accessibility problem, please use our{" "}
      <a href="/contact">Contact page</a> and describe the barrier you
      encountered and the assistive technology you are using.
    </p>
  </StaticPage>
);

// ─── Newsroom ────────────────────────────────────────────────────────────────

export const NewsroomPage = () => (
  <StaticPage
    title="Newsroom"
    description="About the FORBES50 newsroom, editorial focus, and press resources."
  >
    <p>
      The FORBES50 newsroom produces independent reporting on business,
      innovation, and leadership. Our coverage spans the companies, people, and
      ideas shaping the global economy.
    </p>

    <h2>Editorial Focus</h2>
    <p>
      We cover the next generation of business — founders, operators, investors,
      and the sectors they are building in. We are particularly interested in
      technology, artificial intelligence, entrepreneurship, finance, and
      leadership at scale.
    </p>

    <h2>Our Standards</h2>
    <p>
      All reporting is original. We verify claims, name our sources where
      possible, and correct errors transparently. See our{" "}
      <a href="/editorial-standards">Editorial Standards</a> and{" "}
      <a href="/fact-checking">Fact-Checking Policy</a>.
    </p>

    <h2>Press and Media Inquiries</h2>
    <p>
      Journalists seeking to write about FORBES50, request comment, or verify
      coverage claims: please contact us via our{" "}
      <a href="/contact">Contact page</a>.
    </p>
  </StaticPage>
);

// ─── Corrections ─────────────────────────────────────────────────────────────

export const CorrectionsPage = () => (
  <StaticPage
    title="Corrections"
    description="FORBES50's corrections policy and how to report errors in our reporting."
  >
    <p>
      FORBES50 is committed to accuracy. When we make a factual error, we
      correct it promptly and transparently.
    </p>

    <h2>Our Policy</h2>
    <p>
      All material corrections are appended to the original article with the
      date of correction. We do not silently remove or alter published content
      to conceal errors. Where an error affects the core substance of an article,
      we publish a prominent correction notice.
    </p>

    <h2>Types of Corrections</h2>
    <ul style={{ paddingLeft: "24px", lineHeight: "1.8" }}>
      <li>
        <strong>Factual correction:</strong> A verifiable fact was stated
        incorrectly.
      </li>
      <li>
        <strong>Attribution correction:</strong> A statement was attributed
        to the wrong person.
      </li>
      <li>
        <strong>Image correction:</strong> An image was captioned or credited
        incorrectly.
      </li>
      <li>
        <strong>Clarification:</strong> The original wording was ambiguous
        or could be misread.
      </li>
    </ul>

    <h2>Report an Error</h2>
    <p>
      To report a suspected error, please use our{" "}
      <a href="/contact">Contact page</a>. Include the article URL, the specific
      claim you believe is incorrect, and — where possible — a primary-source
      reference supporting the correction.
    </p>
  </StaticPage>
);

// ─── Content License ──────────────────────────────────────────────────────────

export const ContentLicensePage = () => (
  <StaticPage
    title="Content License"
    description="Licensing and permissions policy for FORBES50 editorial content."
  >
    <p>
      All original editorial content, articles, photography, graphics, and
      design published on FORBES50 are protected by copyright.
    </p>

    <h2>Permitted Use</h2>
    <p>
      You may share links to FORBES50 articles freely. Brief quotations for the
      purpose of commentary, criticism, or news reporting are permitted under
      applicable fair-use and fair-dealing provisions, provided that the source
      is clearly attributed and a link to the original article is included.
    </p>

    <h2>Prohibited Use</h2>
    <ul style={{ paddingLeft: "24px", lineHeight: "1.8" }}>
      <li>Reproducing full articles on another website or publication</li>
      <li>Commercial redistribution of our content without written permission</li>
      <li>Removing attribution or authorship information</li>
      <li>Using our content to train AI models without express agreement</li>
    </ul>

    <h2>Licensing Requests</h2>
    <p>
      To request a licence to republish, syndicate, or otherwise reproduce
      FORBES50 content, contact us via our{" "}
      <a href="/contact">Contact page</a> with a description of the content
      and your intended use. We evaluate all licensing requests individually.
    </p>
  </StaticPage>
);

// ─── Newsletters ─────────────────────────────────────────────────────────────

export const NewslettersPage = () => (
  <StaticPage
    title="Newsletters"
    description="Subscribe to FORBES50 newsletters covering business, markets, and technology."
  >
    <p>
      Get original FORBES50 reporting delivered directly to your inbox.
    </p>

    <h2>The FORBES50 Brief</h2>
    <p>
      Our flagship newsletter covering business, markets, and technology — the
      stories worth your attention, delivered twice a week.
    </p>

    <div
      style={{
        marginTop: "24px",
        padding: "28px",
        border: "1px solid var(--border, #e0e0d8)",
        background: "var(--bg-subtle, #f8f8f6)",
      }}
    >
      <h3 style={{ marginBottom: "12px" }}>Subscribe to The Brief</h3>
      <p style={{ marginBottom: "16px", color: "var(--muted, #888)" }}>
        Newsletter delivery is currently being configured. Sign up below to
        be notified when The Brief launches.
      </p>
      <input
        type="email"
        placeholder="Email address"
        disabled
        style={{
          padding: "12px",
          width: "100%",
          maxWidth: "320px",
          marginRight: "8px",
          border: "1px solid var(--border, #ccc)",
          fontFamily: "inherit",
        }}
      />
      <button disabled className="button button--dark" style={{ marginTop: "8px" }}>
        Notify me
      </button>
    </div>
  </StaticPage>
);
