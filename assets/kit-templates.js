/* Templates for /kit. Edit text here; kit.js renders it.
   Placeholders: {name} {company} {role} {link_paren} {slot} {why} {exp} {date}
   fields: which inputs a template needs (name, company, role, link, slot, why).
   limit: character limit shown under the text (LinkedIn connection notes). */
window.KIT_TEMPLATES = [
  {
    id: 'outreach', label: 'LinkedIn outreach', icon: '📤',
    situations: [
      {
        id: 'post', label: '📢 They posted a hiring opening', nameLabel: 'Their first name',
        formats: [
          { id: 'note', label: 'Connection note', limit: 200, fields: ['name', 'company', 'role'], hint: 'Send with the connection request.',
            text: 'Hi {name}, saw your post about the {role} opening at {company}. Senior Platform & Backend Engineer here (8+ yrs, Python, Laravel, AWS), can join in 15 days. Keen to connect!' },
          { id: 'message', label: 'Message', fields: ['name', 'company', 'role', 'link'], hint: 'Send once they accept, or as an InMail.',
            text: 'Hi {name},\n\nI came across your post about the {role} opening at {company}{link_paren} and would love to be considered.\n\nA quick snapshot:\n• 8+ years in backend and platform engineering, currently Senior Platform Engineer at DTDC\n• Python (Django), PHP (Laravel), AWS, Docker, Keycloak, AWS Secrets Manager\n• Helped scale a payments product from $0 to $5M+ and cut production bugs by 86%\n• Notice period: 15 days\n\nResume: https://echobash.com/resume\nPortfolio: https://echobash.com\n\nHappy to share anything else you need. Thanks for posting!\n\nAli' },
          { id: 'comment', label: 'Comment', fields: [], hint: 'Post under their hiring post, then send the message.',
            text: 'Interested! Senior Platform & Backend Engineer with 8+ years in Python (Django), Laravel and AWS, can join in 15 days. Sending you a DM with my resume.' },
          { id: 'followup', label: 'Follow-up', fields: ['name', 'company', 'role'], hint: 'Send 4–5 days after the first message if there is no reply.',
            text: 'Hi {name}, just following up on my note about the {role} role at {company}. I\'m still very interested and can join in 15 days. Resume: https://echobash.com/resume. Thanks!' }
        ]
      },
      {
        id: 'alumni', label: '🎓 NIT Hamirpur alum at the company', nameLabel: 'Their first name',
        formats: [
          { id: 'note', label: 'Connection note', limit: 200, fields: ['name', 'company', 'role'], hint: 'Send with the connection request.',
            text: 'Hi {name}, fellow NIT Hamirpur alum (CSE 2018) here! I\'m a Senior Platform & Backend Engineer applying for the {role} role at {company}. Would love to connect.' },
          { id: 'message', label: 'Referral ask', fields: ['name', 'company', 'role', 'link'], hint: 'Send once they accept.',
            text: 'Hi {name},\n\nHope you\'re doing well! I\'m Ali, NIT Hamirpur CSE 2018 batch, and saw that you\'re at {company}.\n\nI\'m applying for the {role} role{link_paren} and would be really grateful for a referral if you think I\'m a fit. In short:\n• 8+ years in backend and platform engineering, currently Senior Platform Engineer at DTDC\n• Python (Django), PHP (Laravel), AWS, Docker; strong security background (CTFtime India #2)\n• Helped scale a payments product from $0 to $5M+ and cut production bugs by 86%\n• Can join in 15 days\n\nResume: https://echobash.com/resume\n\nI can also send a short blurb for the referral form to save you time. Totally understand if it isn\'t possible. Thanks a lot!\n\nAli' },
          { id: 'blurb', label: 'Referral blurb', fields: ['role', 'link'], hint: 'Give this to them to paste into the referral form.',
            text: 'Referring Ali Anwar for the {role} role{link_paren}. Ali is a fellow NIT Hamirpur (CSE 2018) alum with 8+ years in backend and platform engineering, currently Senior Platform Engineer at DTDC. He works in Python (Django), PHP (Laravel), AWS and Docker, helped scale a payments product from $0 to $5M+, cut production bugs by 86%, and ranked India #2 on CTFtime. Notice period: 15 days. Resume: https://echobash.com/resume' },
          { id: 'followup', label: 'Follow-up', fields: ['name', 'company', 'role'], hint: 'Send 4–5 days later if there is no reply.',
            text: 'Hi {name}, gentle nudge on the referral for the {role} role at {company}, in case my message got buried. Happy to send anything that makes it easier. Thanks again!' }
        ]
      },
      {
        id: 'cold', label: '👋 Someone I don\'t know at the company', nameLabel: 'Their first name',
        formats: [
          { id: 'note', label: 'Connection note', limit: 200, fields: ['name', 'company'], hint: 'Send with the connection request.',
            text: 'Hi {name}, I\'m a Senior Platform & Backend Engineer (8+ yrs, Python, Laravel, AWS) interested in {company}. Would love to connect and learn about your team.' },
          { id: 'message', label: 'Message', fields: ['name', 'company', 'role', 'link'], hint: 'Send once they accept, or as an InMail.',
            text: 'Hi {name},\n\nHope you don\'t mind the cold message. I\'m Ali, a Senior Platform & Backend Engineer with 8+ years of experience, currently at DTDC.\n\nI\'m keen on {company} and noticed the {role} opening{link_paren}. Would you be open to referring me, or pointing me to the right person on the hiring team?\n\nIn short: Python (Django), PHP (Laravel), AWS and Docker. I helped scale a payments product from $0 to $5M+ and cut production bugs by 86%. I can join in 15 days.\n\nResume: https://echobash.com/resume\n\nThanks for your time!\nAli' },
          { id: 'followup', label: 'Follow-up', fields: ['name', 'company', 'role'], hint: 'Send 4–5 days later if there is no reply.',
            text: 'Hi {name}, following up on my earlier message about the {role} role at {company}. Even a pointer to the right person would help a lot. Thanks!' }
        ]
      }
    ]
  },
  {
    id: 'replies', label: 'Recruiter replies', icon: '💬',
    situations: [
      {
        id: 'li-recruiter', label: '💼 A recruiter messaged me on LinkedIn', nameLabel: 'Recruiter\'s first name',
        formats: [
          { id: 'interested', label: 'Interested', fields: ['name', 'company', 'role'], hint: 'Shares everything they need so they can move fast.',
            text: 'Hi {name},\n\nThanks for reaching out! The {role} role at {company} sounds interesting, and I\'d be happy to explore it.\n\nQuick details:\n• Current: Senior Platform Engineer at DTDC, {exp} in backend and platform engineering\n• Stack: Python (Django), PHP (Laravel), AWS, Docker, MySQL/PostgreSQL, Redis\n• Notice period: 15 days\n• Location: Gurugram; open to Bengaluru or anywhere in India (remote, hybrid or on-site)\n\nResume: https://echobash.com/resume\n\nCould you share the JD and a good time to talk?\n\nAli' },
          { id: 'details', label: 'Ask for details', fields: ['name', 'company', 'role'], hint: 'When the message is vague. Get the facts before a call.',
            text: 'Hi {name}, thanks for thinking of me! Before we take it forward, could you share a few details about the {role} role at {company}: the JD, the team and tech stack, the location or work mode, and the budget range? Happy to jump on a call after that.\n\nAli' },
          { id: 'notfit', label: 'Not a fit', fields: ['name', 'company', 'role'], hint: 'Polite no that keeps the door open.',
            text: 'Hi {name}, thanks for reaching out about the {role} role at {company}. It isn\'t quite the right fit for me, as I\'m focusing on Senior Backend and Senior Platform Engineer roles. I\'d love to stay in touch if something like that opens up. Have a great week!\n\nAli' }
        ]
      },
      {
        id: 'email-recruiter', label: '📧 A recruiter emailed me', nameLabel: 'Recruiter\'s first name',
        formats: [
          { id: 'interested', label: 'Interested', fields: ['name', 'company', 'role'], subject: 'Re: {role} at {company}', hint: 'Attach the resume PDF from Files below.',
            text: 'Hi {name},\n\nThank you for reaching out about the {role} position at {company}. I\'m interested and would be glad to discuss it further.\n\nA quick summary:\n- Current role: Senior Platform Engineer at DTDC Express Ltd. (since June 2025)\n- Total experience: {exp} in backend and platform engineering\n- Core skills: Python (Django), PHP (Laravel), AWS, Docker, CI/CD, MySQL/PostgreSQL, Redis, Keycloak, AWS Secrets Manager\n- Notice period: 15 days\n- Location: Gurugram; open to Bengaluru or anywhere in India (remote, hybrid or on-site)\n\nI\'ve attached my resume. You can also view it at https://echobash.com/resume.\n\nPlease share a few time slots that work for a call.\n\nBest regards,\nAli Anwar\n+91 7018002648\nlinkedin.com/in/echobash | echobash.com' },
          { id: 'schedule', label: 'Confirm a call', fields: ['name', 'company', 'role', 'slot'], subject: 'Re: {role} at {company}', hint: 'Fill in when you\'re free.',
            text: 'Hi {name},\n\nThanks for the update. I\'d be happy to speak about the {role} role at {company}. I\'m available {slot}.\n\nPlease send a calendar invite to this email, or call me on +91 7018002648.\n\nBest regards,\nAli Anwar' },
          { id: 'notfit', label: 'Not a fit', fields: ['name', 'company', 'role'], subject: 'Re: {role} at {company}', hint: 'Polite no that keeps the door open.',
            text: 'Hi {name},\n\nThank you for considering me for the {role} position at {company}. After going through the details, I don\'t think it\'s the right fit for me at the moment, as I\'m focusing on Senior Backend and Senior Platform Engineer roles.\n\nI\'d be glad to stay in touch for similar opportunities in the future.\n\nBest regards,\nAli Anwar' }
        ]
      }
    ]
  },
  {
    id: 'cover', label: 'Cover letter', icon: '✉️',
    situations: [
      {
        id: 'cover', label: '✉️ Cover letter', nameLabel: 'Hiring manager\'s name',
        formats: [
          { id: 'full', label: 'Full letter', fields: ['name', 'company', 'role', 'link', 'why'], print: true, hint: 'Paste into the application, or save it as a PDF.',
            text: '{date}\n\nDear {name},\n\nI\'m writing to apply for the {role} position at {company}{link_paren}. I\'m a Senior Platform & Backend Engineer with {exp} of experience building and securing production systems across Logistics, FinTech and EdTech, and I\'d love to bring that experience to your team.{why}\n\nAt DTDC, one of India\'s largest courier networks, I single-handedly led the Singapore–India cross-border launch, rolled out Sentry across services to cut production bugs by 86%, and ran security assessments on 8 projects that surfaced 168 vulnerabilities. I also moved secrets into AWS Secrets Manager, introduced Keycloak SSO, and helped migrate the customer portal to an in-house Laravel platform while raising test coverage from 30% to 88%.\n\nBefore that, as the first PHP engineer at Zomentum, I was a core developer on Zomentum Payments, integrating Xero, QuickBooks and Adyen, and helped scale transactions from $0 to $5M+ in under a year.\n\nMy core stack is Python (Django), PHP (Laravel), AWS, Docker and CI/CD, backed by a strong security background (India #2 on CTFtime) and hands-on work building AI tools with LangChain and MCP. I can join within 15 days.\n\nThank you for your time and consideration. I\'d welcome the chance to discuss how I can help {company}.\n\nSincerely,\nAli Anwar\n+91 7018002648 | anwarali377@gmail.com\nlinkedin.com/in/echobash | echobash.com' },
          { id: 'short', label: 'Short version', fields: ['name', 'company', 'role', 'why'], hint: 'For application text boxes and email bodies.',
            text: 'Dear {name},\n\nI\'d like to apply for the {role} role at {company}. I\'m a Senior Platform & Backend Engineer with {exp} of experience in Python (Django), PHP (Laravel), AWS and Docker.{why}\n\nAt DTDC I cut production bugs by 86%, led the Singapore–India cross-border launch, and ran security assessments that found 168 vulnerabilities. At Zomentum I helped scale a payments product from $0 to $5M+ in under a year.\n\nI can join within 15 days. My resume is at https://echobash.com/resume, and I\'d welcome a conversation.\n\nBest regards,\nAli Anwar' }
        ]
      }
    ]
  }
];
