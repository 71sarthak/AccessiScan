import dotenv from 'dotenv';

dotenv.config();

function generateConcreteFix(issue, htmlSnippet, selector) {
  const id = issue.id;

  if (id === 'landmark-one-main') {
    return {
      issueTitle: "Missing Main Landmark",
      severity: "High",
      selector: selector || "body",
      currentCode: htmlSnippet || "<body>\n  <div>...content...</div>\n</body>",
      fixedCode: "<body>\n  <header>...</header>\n  <main id=\"main-content\">\n    <!-- Core page content goes here -->\n  </main>\n  <footer>...</footer>\n</body>",
      explanation: "Screen reader users jump directly to the primary content of the page using landmark shortcuts. Without a <main> element, users must listen through header and navigational elements repeatedly.",
      affectedUsers: "Blind users and keyboard navigators relying on screen readers.",
      implementation: "Wrap the primary content area of your document inside a <main id=\"main-content\"> tag.",
      scoreImpact: "+5 Points"
    };
  }

  if (id === 'page-has-heading-one') {
    return {
      issueTitle: "Missing Top-Level Heading (H1)",
      severity: "Medium",
      selector: selector || "main",
      currentCode: htmlSnippet || "<div class=\"title\">Page Title</div>",
      fixedCode: "<h1 class=\"text-2xl font-bold\">Descriptive Page Title</h1>",
      explanation: "Heading levels establish an outline of the page. An H1 element acts as the primary headline so assistive technology users understand the purpose of the current page.",
      affectedUsers: "Screen reader users skimming document hierarchy.",
      implementation: "Ensure every page has exactly one prominent <h1> describing the content.",
      scoreImpact: "+4 Points"
    };
  }

  if (id === 'region') {
    return {
      issueTitle: "Content Uncontained by Landmarks",
      severity: "Medium",
      selector: selector || "div",
      currentCode: htmlSnippet || "<div>Content floating outside landmark</div>",
      fixedCode: "<section aria-labelledby=\"section-heading\">\n  <h2 id=\"section-heading\">Section Title</h2>\n  <p>Content contained inside semantic landmark</p>\n</section>",
      explanation: "All perceivable content should reside inside an appropriate ARIA landmark or HTML5 sectioning element (<header>, <nav>, <main>, <aside>, <section>, or <footer>).",
      affectedUsers: "Users navigating via landmark rotor menus in NVDA and VoiceOver.",
      implementation: "Move orphaned elements into <main>, <nav>, or wrap in a <section aria-label=\"...\">.",
      scoreImpact: "+3 Points"
    };
  }

  if (id === 'image-alt') {
    return {
      issueTitle: "Missing Image Alternative Text",
      severity: "High",
      selector: selector || "img",
      currentCode: htmlSnippet || "<img src=\"banner.jpg\">",
      fixedCode: "<img src=\"banner.jpg\" alt=\"Detailed description of visual content\">",
      explanation: "Screen readers read out the 'alt' attribute to convey what an image depicts. If missing, assistive tools read long unhelpful file names or skip the image completely.",
      affectedUsers: "Blind and low vision users relying on screen readers.",
      implementation: "Locate the <img> tag and add an 'alt' attribute describing the image context, or alt=\"\" if purely decorative.",
      scoreImpact: "+5 Points"
    };
  }

  if (id === 'color-contrast') {
    return {
      issueTitle: "Insufficient Color Contrast Ratio",
      severity: "High",
      selector: selector,
      currentCode: htmlSnippet || "<div style=\"color: #999; background: #fff;\">Light Text</div>",
      fixedCode: "<div style=\"color: #1f2937; background: #ffffff;\">High Contrast Text</div>",
      explanation: "The contrast between the text foreground and background color is below the WCAG AA minimum requirement of 4.5:1, making it illegible for many users.",
      affectedUsers: "Users with low vision, color deficiency, or viewing on mobile in bright sunlight.",
      implementation: "Darken the text color (e.g. #1f2937) or lighten background to achieve at least 4.5:1 ratio.",
      scoreImpact: "+4 Points"
    };
  }

  if (id === 'html-has-lang') {
    return {
      issueTitle: "Missing Document Language Attribute",
      severity: "Medium",
      selector: "html",
      currentCode: "<html>",
      fixedCode: "<html lang=\"en\">",
      explanation: "Screen readers use the document language attribute to select the correct speech synthesizer pronunciation rules.",
      affectedUsers: "Users relying on text-to-speech tools and screen readers.",
      implementation: "Add the 'lang' attribute to your root <html> tag (e.g., lang=\"en\").",
      scoreImpact: "+2 Points"
    };
  }

  if (id === 'button-name' || id === 'link-name') {
    return {
      issueTitle: id === 'button-name' ? "Unlabeled Button" : "Unlabeled Hyperlink",
      severity: "High",
      selector: selector,
      currentCode: htmlSnippet || "<button><i class=\"icon-search\"></i></button>",
      fixedCode: "<button aria-label=\"Search site\" type=\"button\">\n  <i class=\"icon-search\" aria-hidden=\"true\"></i>\n  <span class=\"sr-only\">Search site</span>\n</button>",
      explanation: "Interactive elements without visible text or an aria-label are read as generic 'Button' or 'Link', leaving users in the dark about where it leads.",
      affectedUsers: "Screen reader users navigating via interactive controls.",
      implementation: "Provide descriptive text inside the element or add an aria-label attribute.",
      scoreImpact: "+4 Points"
    };
  }

  if (id === 'label' || id === 'form-field-multiple-labels') {
    return {
      issueTitle: "Missing Form Input Label",
      severity: "High",
      selector: selector,
      currentCode: htmlSnippet || "<input type=\"text\" placeholder=\"Email\">",
      fixedCode: "<label for=\"user-email\" class=\"block text-sm font-medium\">Email Address</label>\n<input id=\"user-email\" type=\"email\" name=\"email\" placeholder=\"you@example.com\">",
      explanation: "Form inputs require an explicit programmatic label. Placeholders disappear when typing and are not reliable accessible names.",
      affectedUsers: "Cognitive, speech-input, and screen reader users filling out forms.",
      implementation: "Associate a <label for=\"inputId\"> with the matching input id.",
      scoreImpact: "+4 Points"
    };
  }

  if (id === 'document-title') {
    return {
      issueTitle: "Missing or Empty Page Title",
      severity: "Medium",
      selector: "head title",
      currentCode: "<head>\n  <title></title>\n</head>",
      fixedCode: "<head>\n  <title>Dashboard & Overview - AccessiGen</title>\n</head>",
      explanation: "The <title> element is the very first thing read by a screen reader when loading a tab. It helps users orient themselves across multiple open windows.",
      affectedUsers: "All users, particularly those with visual impairments or cognitive disabilities.",
      implementation: "Add a meaningful, unique <title> tag inside the <head> element.",
      scoreImpact: "+3 Points"
    };
  }

  if (id === 'bypass' || id === 'skip-link') {
    return {
      issueTitle: "Missing Skip Navigation Link",
      severity: "Medium",
      selector: "body > a:first-child",
      currentCode: "<body>\n  <nav>...</nav>",
      fixedCode: "<body>\n  <a href=\"#main-content\" class=\"sr-only focus:not-sr-only focus:p-4 focus:bg-purple-600 focus:text-white\">Skip to main content</a>\n  <header>...</header>",
      explanation: "Keyboard users must tab through every link in headers and menus on every page unless a skip-to-content bypass mechanism is present.",
      affectedUsers: "Motor-impaired keyboard users and switch device navigators.",
      implementation: "Add an anchor link at the top of <body> pointing directly to #main-content.",
      scoreImpact: "+3 Points"
    };
  }

  // Generative fallback for any other Axe ID with dynamic, concrete code
  const cleanTitle = issue.help || `Remediate ${id}`;
  const elementTag = htmlSnippet.match(/<([a-zA-Z0-9]+)/)?.[1] || "element";
  
  return {
    issueTitle: cleanTitle,
    severity: issue.impact === 'critical' ? 'Critical' : (issue.impact === 'serious' ? 'High' : 'Medium'),
    selector: selector || elementTag,
    currentCode: htmlSnippet || `<${elementTag}>`,
    fixedCode: `<${elementTag} aria-label="${cleanTitle}" role="region">\n  ${htmlSnippet ? htmlSnippet.replace(/</g, '  <') : '<!-- Accessible content -->'}\n</${elementTag}>`,
    explanation: issue.description || `The ${elementTag} fails WCAG accessibility criteria and prevents assistive devices from interpreting it correctly.`,
    affectedUsers: "Users relying on assistive technology and keyboard navigation.",
    implementation: `Inspect ${selector || elementTag} and update attributes to ensure compliance: ${issue.help || 'ensure proper labels and keyboard focus'}.`,
    scoreImpact: "+2 Points"
  };
}

export function generateFallbackRemediation(issues) {
  if (!issues || issues.length === 0) {
    return [];
  }

  const remediation = [];

  issues.forEach(issue => {
    const htmlSnippet = issue.affectedElements?.[0]?.html?.substring(0, 150) || "";
    const selector = issue.affectedElements?.[0]?.target?.[0] || "Unknown Element";
    remediation.push(generateConcreteFix(issue, htmlSnippet, selector));
  });

  return remediation.slice(0, 10);
}

export async function generateRemediationEngine(issues) {
  if (!issues || issues.length === 0) {
    return [];
  }

  // If OpenRouter is configured with a valid key, attempt cloud enhancement
  if (process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY !== 'your_openrouter_api_key_here') {
    try {
      const impactWeights = { critical: 4, serious: 3, moderate: 2, minor: 1 };
      const sortedIssues = [...issues].sort((a, b) => 
        impactWeights[b.impact] - impactWeights[a.impact]
      ).slice(0, 8);

      const promptData = sortedIssues.map(issue => ({
        id: issue.id,
        impact: issue.impact,
        description: issue.description,
        help: issue.help,
        selector: issue.affectedElements?.[0]?.target?.[0] || "Unknown Element",
        html: issue.affectedElements?.[0]?.html?.substring(0, 150) || "No HTML provided",
        domContext: issue.affectedElements?.[0]?.domContext || null
      }));

      const systemPrompt = `You are a Senior Accessibility Engineer.
Generate actionable HTML/JSX code fixes. For each issue provide:
[
  {
    "issueTitle": "Concise Title",
    "severity": "Critical | High | Medium | Low",
    "selector": "CSS selector",
    "currentCode": "failing HTML snippet",
    "fixedCode": "corrected HTML snippet with real attributes",
    "explanation": "Clear explanation",
    "affectedUsers": "Affected users",
    "implementation": "1-2 instructions",
    "scoreImpact": "+X Points"
  }
]
Return ONLY JSON array.`;

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "meta-llama/llama-3.1-8b-instruct:free",
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: JSON.stringify(promptData) }
          ],
          temperature: 0.2
        })
      });

      if (response.ok) {
        const jsonResponse = await response.json();
        const aiContent = jsonResponse.choices?.[0]?.message?.content;
        if (aiContent) {
          let jsonString = aiContent;
          const match = aiContent.match(/\[[\s\S]*\]/);
          if (match) jsonString = match[0];
          const parsed = JSON.parse(jsonString);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      }
    } catch (err) {
      console.warn("OpenRouter API remediation failed, using intelligent built-in generator:", err.message);
    }
  }

  // Fallback to built-in concrete fix generator
  return generateFallbackRemediation(issues);
}

export function generateLighthouseSuggestions(lighthouseData) {
  if (!lighthouseData || !lighthouseData.audits) return [];
  
  const suggestions = [];
  
  const { metrics } = lighthouseData;
  if (metrics) {
    if (metrics.lcp > 2500) {
      suggestions.push({
        title: "Improve Largest Contentful Paint (LCP)",
        description: `LCP is ${((metrics.lcp)/1000).toFixed(1)}s (Goal: < 2.5s). Optimize loading of hero images and defer non-critical JS.`,
        category: "Performance",
        scoreImpact: "High",
        priority: "High"
      });
    }
    if (metrics.tbt > 200) {
      suggestions.push({
        title: "Reduce Total Blocking Time (TBT)",
        description: `TBT is ${Math.round(metrics.tbt)}ms (Goal: < 200ms). Break up long tasks and minify JavaScript bundles.`,
        category: "Performance",
        scoreImpact: "High",
        priority: "High"
      });
    }
    if (metrics.cls > 0.1) {
      suggestions.push({
        title: "Fix Cumulative Layout Shift (CLS)",
        description: `CLS is ${metrics.cls.toFixed(2)} (Goal: < 0.1). Add explicit width and height dimensions to media.`,
        category: "Performance",
        scoreImpact: "Medium",
        priority: "Medium"
      });
    }
  }

  const allAudits = [...(lighthouseData.audits.seo || []), ...(lighthouseData.audits.bestPractices || [])];
  
  allAudits.forEach(audit => {
    if (audit.score !== null && audit.score < 1) {
      suggestions.push({
        title: audit.title,
        description: audit.description,
        category: lighthouseData.audits.seo?.find(a => a.id === audit.id) ? "SEO" : "Best Practices",
        scoreImpact: "Medium",
        priority: "Medium"
      });
    }
  });

  return suggestions.slice(0, 10);
}
