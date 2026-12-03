export type HelpRole = "student" | "educator" | "parent";

const ROLE_SESSION_KEY = "enya-help-center-role";

// This audience hint only changes content order; it is not an authorization signal.
export function normalizeHelpRole(value: string | null): HelpRole | null {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "teacher") return "educator";
  if (normalized === "student" || normalized === "educator" || normalized === "parent") {
    return normalized;
  }
  return null;
}

function readStoredHelpRole(): HelpRole | null {
  try {
    return normalizeHelpRole(window.sessionStorage.getItem(ROLE_SESSION_KEY));
  } catch (error) {
    console.warn("Help Center role preference could not be read from this tab.", error);
    return null;
  }
}

function storeHelpRole(role: HelpRole): void {
  try {
    window.sessionStorage.setItem(ROLE_SESSION_KEY, role);
  } catch (error) {
    console.warn("Help Center role preference could not be saved for this tab.", error);
  }
}

export function useHelpRole(): HelpRole | null {
  const [role, setRole] = useState<HelpRole | null>(null);

  useEffect(() => {
    const requestedRole = normalizeHelpRole(
      new URLSearchParams(window.location.search).get("role"),
    );
    if (requestedRole) {
      storeHelpRole(requestedRole);
      setRole(requestedRole);
      return;
    }

    setRole(readStoredHelpRole());
  }, []);

  return role;
}

type RoleGuide = {
  title: string;
  description: string;
  href: string;
  image?: string;
};

const overviewVideos: Record<
  HelpRole,
  { audience: string; src: string; poster: string }
> = {
  educator: {
    audience: "Teacher",
    src: "/videos/teacherdashboard.mp4",
    poster: "/images/teacher-overview-poster.jpg",
  },
  parent: {
    audience: "Parent",
    src: "/videos/parent-dashboard.mp4",
    poster: "/images/parent-home-empty-state.png",
  },
  student: {
    audience: "Student",
    src: "/videos/student-dashboard.mp4",
    poster: "/images/student-home.png",
  },
};

export const RoleAwareDashboardVideo = () => {
  const role = useHelpRole();

  if (!role) {
    return null;
  }

  const video = overviewVideos[role];
  return (
    <div className="space-y-3">
      <figure className="my-4">
        <video
          controls
          playsInline
          preload="metadata"
          poster={video.poster}
          src={video.src}
          className="w-full aspect-video rounded-xl"
          aria-label={`${video.audience} dashboard walkthrough`}
        >
          Your browser does not support HTML video.{" "}
          <a href={video.src}>Download the walkthrough video</a>.
        </video>
        <figcaption className="mt-2 text-sm text-gray-500">
          {video.audience} dashboard walkthrough
        </figcaption>
      </figure>
      {role === "student" && (
        <p>
          New to Enya Learning?{" "}
          <a href="/guides/student-onboarding">Watch the student onboarding walkthrough</a>.
        </p>
      )}
    </div>
  );
};

const roleLabels: Record<HelpRole, string> = {
  educator: "Teacher",
  parent: "Parent",
  student: "Student",
};

const overviewGuides: RoleGuide[] = [
  {
    title: "Teacher overview",
    description: "Explore courses, classrooms, resources, and student learning tools.",
    href: "/guides/educators",
    image: "/images/home-educators.png",
  },
  {
    title: "Parent overview",
    description: "Find your child's learning activity, courses, and school resources.",
    href: "/guides/parents",
    image: "/images/home-parents.png",
  },
  {
    title: "Student introduction",
    description: "Find account setup, your homepage, courses, and games.",
    href: "/guides/students",
    image: "/images/home-students.png",
  },
];

const roleGuides: Record<HelpRole, RoleGuide[]> = {
  educator: [
    overviewGuides[0],
    {
      title: "Teacher onboarding",
      description: "Get oriented to your teaching dashboard, courses, and classrooms.",
      href: "/guides/teacher-onboarding",
      image: "/images/home-educators.png",
    },
    {
      title: "Create a course",
      description: "Plan a course, choose its grade and curriculum, and add resources.",
      href: "/guides/tutorials/create-a-course",
      image: "/images/teacher-course-creation.png",
    },
    {
      title: "Set up a classroom",
      description: "Create a classroom and add students to its roster.",
      href: "/guides/educators#set-up-a-classroom",
      image: "/images/teacher-classroom-roster.png",
    },
  ],
  parent: [
    overviewGuides[1],
    {
      title: "Parent onboarding",
      description: "Get started with your parent account and find your child's learning.",
      href: "/guides/parent-onboarding",
      image: "/images/parent-home-empty-state.png",
    },
    {
      title: "Browse courses",
      description: "Find and preview courses for your child.",
      href: "/guides/parents#browse-courses",
      image: "/images/parent-course-library.png",
    },
    {
      title: "Find school resources",
      description: "Browse materials shared by your child's school.",
      href: "/guides/parents#find-school-resources",
      image: "/images/home-parents.png",
    },
  ],
  student: [
    overviewGuides[2],
    {
      title: "Student onboarding",
      description: "Watch the student setup and first learning activities.",
      href: "/guides/student-onboarding",
      image: "/images/home-getting-started.png",
    },
    {
      title: "Join a classroom",
      description: "Use your teacher's classroom code to join a class.",
      href: "/guides/tutorials/joining-a-classroom",
      image: "/images/teacher-classroom-roster.png",
    },
    {
      title: "How XP works",
      description: "Learn which activities earn XP and where to check your totals.",
      href: "/guides/tutorials/how-xp-works",
      image: "/images/student-home.png",
    },
  ],
};

const getStartedGuide: RoleGuide = {
  title: "Getting started",
  description: "Sign in, choose your role, and find your way around Enya Learning.",
  href: "/guides/getting-started",
  image: "/images/home-getting-started.png",
};

const allGuides: RoleGuide[] = [
  ...overviewGuides,
  roleGuides.student[1],
  ...roleGuides.educator.slice(1),
  ...roleGuides.parent.slice(1),
  ...roleGuides.student.slice(2),
  getStartedGuide,
].filter(
  (guide, index, guides) =>
    guides.findIndex((candidate) => candidate.href === guide.href) === index,
);

const GENERAL_GUIDES_PAGE_SIZE = 4;

export const RoleAwareGuides = () => {
  const role = useHelpRole();
  const [currentPage, setCurrentPage] = useState(0);
  const guides = role ? roleGuides[role] : allGuides;
  const pageCount = role ? 1 : Math.ceil(guides.length / GENERAL_GUIDES_PAGE_SIZE);
  const visibleGuides = role
    ? guides
    : guides.slice(
        currentPage * GENERAL_GUIDES_PAGE_SIZE,
        (currentPage + 1) * GENERAL_GUIDES_PAGE_SIZE,
      );
  const guideHubHref = role ? `/guides?role=${role}` : "/guides";
  return (
    <>
      <h2 id="guides">{role ? `${roleLabels[role]} Guides` : "Guides"}</h2>
      <RoleAwareDashboardVideo />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {visibleGuides.map((guide) => (
          <a
            key={guide.href}
            href={guide.href}
            className="card help-course-card block text-inherit no-underline"
          >
            {guide.image && <img src={guide.image} alt="" />}
            <div className="p-4">
              <h3 className="mb-2 mt-0 text-lg font-semibold">{guide.title}</h3>
              <p className="mb-0">{guide.description}</p>
            </div>
          </a>
        ))}
      </div>
      {!role && pageCount > 1 && (
        <nav className="help-guide-pagination" aria-label="Guide pages">
          <button
            type="button"
            className="help-guide-pagination__button"
            onClick={() => setCurrentPage((page) => page - 1)}
            disabled={currentPage === 0}
          >
            Previous
          </button>
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              type="button"
              key={index}
              className="help-guide-pagination__button help-guide-pagination__page"
              onClick={() => setCurrentPage(index)}
              aria-label={`Show guide page ${index + 1}`}
              aria-current={index === currentPage ? "page" : undefined}
            >
              {index + 1}
            </button>
          ))}
          <span aria-live="polite">
            Page {currentPage + 1} of {pageCount}
          </span>
          <button
            type="button"
            className="help-guide-pagination__button"
            onClick={() => setCurrentPage((page) => page + 1)}
            disabled={currentPage === pageCount - 1}
          >
            Next
          </button>
        </nav>
      )}
      <p>
        <a href={guideHubHref}>View all guides</a>
      </p>
    </>
  );
};

type FeaturedFaq = {
  question: string;
  answer: string;
  href: string;
};

const featuredFaqs: Record<HelpRole, FeaturedFaq[]> = {
  educator: [
    {
      question: "How do I create a course?",
      answer: "Start with a course prompt or pre-made example, then choose its grade and curriculum.",
      href: "/guides/educators#create-a-course",
    },
    {
      question: "How do I set up a classroom?",
      answer: "Create a classroom, then add students yourself or import a roster.",
      href: "/guides/educators#set-up-a-classroom",
    },
    {
      question: "Where can I review student learning?",
      answer: "Open Analytics to review information about your students and their learning.",
      href: "/guides/educators#follow-learning-and-share-feedback",
    },
  ],
  parent: [
    {
      question: "How can I check my child's recent activity?",
      answer: "Open Home to see recent activity for your connected students.",
      href: "/guides/parents#start-at-home",
    },
    {
      question: "How do I find courses for my child?",
      answer: "Open Courses to browse, search, and preview Enya courses.",
      href: "/guides/parents#browse-courses",
    },
    {
      question: "Where can I find school resources?",
      answer: "Open Resources to browse materials shared by your child's school.",
      href: "/guides/parents#find-school-resources",
    },
  ],
  student: [
    {
      question: "Where can I watch the student onboarding walkthrough?",
      answer: "The video shows student setup and the first learning activities.",
      href: "/faqs/student-onboarding",
    },
    {
      question: "How do I find courses?",
      answer: "Choose Explore to browse available courses and open one to start learning.",
      href: "/guides/students/courses/explore-courses",
    },
    {
      question: "How do I join a classroom?",
      answer: "Open Classrooms, choose Join Classroom, and enter the code from your teacher.",
      href: "/faqs/join-a-classroom",
    },
  ],
};

const commonFaqs: FeaturedFaq[] = [
  {
    question: "What is Enya Learning?",
    answer:
      "Enya Learning is a learning platform focused on literacy for students, educators, and parents. It brings courses and role-specific learning tools together in one place.",
    href: "/faqs/what-is-enya-learning",
  },
  {
    question: "Who is this help center for?",
    answer:
      "This help center is for students, educators, and parents using Enya Learning. Choose the guides that best match your role.",
    href: "/faqs",
  },
  {
    question: "How do I get started?",
    answer:
      "If you already have an account, sign in through your Enya Learning sign-in page. If you are new, start the sign-up flow and select your role.",
    href: "/guides/getting-started",
  },
];

type HelpSearchResult = {
  title: string;
  href: string;
  kind: "Guide" | "FAQ";
  keywords: string;
  role?: HelpRole;
};

function makeGuideSearchResults(role: HelpRole, guides: RoleGuide[]): HelpSearchResult[] {
  return guides.map((guide) => ({
    title: guide.title,
    href: guide.href,
    kind: "Guide",
    keywords: `${roleLabels[role]} ${guide.title} ${guide.description}`,
    role,
  }));
}

function makeFaqSearchResults(role: HelpRole, faqs: FeaturedFaq[]): HelpSearchResult[] {
  return faqs.map((faq) => ({
    title: faq.question,
    href: faq.href,
    kind: "FAQ",
    keywords: `${roleLabels[role]} ${faq.question} ${faq.answer}`,
    role,
  }));
}

const helpSearchIndex: HelpSearchResult[] = [
  ...makeGuideSearchResults("student", roleGuides.student),
  ...makeGuideSearchResults("educator", roleGuides.educator),
  ...makeGuideSearchResults("parent", roleGuides.parent),
  {
    title: "Getting started",
    href: "/guides/getting-started",
    kind: "Guide",
    keywords: "account sign in sign up role",
  },
  ...makeFaqSearchResults("student", featuredFaqs.student),
  ...makeFaqSearchResults("educator", featuredFaqs.educator),
  ...makeFaqSearchResults("parent", featuredFaqs.parent),
  ...commonFaqs.map((faq) => ({
    title: faq.question,
    href: faq.href,
    kind: "FAQ" as const,
    keywords: `${faq.question} ${faq.answer}`,
  })),
  {
    title: "I forgot my password. How can I reset it?",
    href: "/faqs/reset-password",
    kind: "FAQ",
    keywords: "forgot password reset sign in login",
  },
  {
    title: "Where can I find help inside Enya Learning?",
    href: "/faqs/where-to-find-guides",
    kind: "FAQ",
    keywords: "help tutorial navigation dashboard",
  },
  {
    title: "How do I assign courses to my classroom?",
    href: "/guides/educators#review-and-assign-courses",
    kind: "FAQ",
    keywords: "educator teacher classroom assign courses",
    role: "educator",
  },
  {
    title: "Where can I check my skill progress?",
    href: "/guides/students/profile/showcase-work",
    kind: "FAQ",
    keywords: "student skills progress activities",
    role: "student",
  },
  {
    title: "How does XP work?",
    href: "/guides/tutorials/how-xp-works",
    kind: "FAQ",
    keywords: "student experience points games rewards",
    role: "student",
  },
  {
    title: "What if my child has not finished joining a classroom?",
    href: "/guides/parents#start-at-home",
    kind: "FAQ",
    keywords: "parent child pending classroom join code",
    role: "parent",
  },
];

export const RoleAwareHelpSearch = () => {
  const role = useHelpRole();
  const [query, setQuery] = useState("");
  const searchTerm = query.trim().toLowerCase();
  const matchedResults = searchTerm
    ? helpSearchIndex
        .filter((item) =>
          `${item.title} ${item.keywords}`.toLowerCase().includes(searchTerm),
        )
        .sort((first, second) => {
          const priority = (item: HelpSearchResult) =>
            item.role === role ? 0 : item.role ? 1 : 2;
          return priority(first) - priority(second);
        })
    : [];
  const visibleResults = matchedResults.slice(0, 8);

  return (
    <div className="help-guide-search help-center-search">
      <label className="help-guide-search__label" htmlFor="help-center-search">
        Search guides and FAQs
      </label>
      <input
        className="help-guide-search__input"
        id="help-center-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Try courses, classroom, XP, or password reset"
      />
      <p className="help-guide-search__status" aria-live="polite">
        {searchTerm
          ? matchedResults.length > visibleResults.length
            ? `Showing ${visibleResults.length} of ${matchedResults.length} results`
            : `${matchedResults.length} ${matchedResults.length === 1 ? "result" : "results"}`
          : "Search across help guides and common questions."}
      </p>
      {searchTerm && matchedResults.length === 0 && (
        <p className="help-guide-search__empty">No matching help articles. Try another search.</p>
      )}
      {visibleResults.length > 0 && (
        <ul className="help-center-search__results" aria-label="Help center search results">
          {visibleResults.map((item) => (
            <li key={`${item.kind}-${item.href}-${item.title}`}>
              <a className="help-center-search__result" href={item.href}>
                <span className="help-center-search__type">{item.kind}</span>
                <span>{item.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const RoleAwareFaqs = () => {
  const role = useHelpRole();
  const faqs = [...(role ? featuredFaqs[role] : []), ...commonFaqs];
  const roleLabel = role ? roleLabels[role].toLowerCase() : null;

  return (
    <>
      <div className="help-faq-list">
        {faqs.map((item) => (
          <details className="help-faq-accordion" key={item.question}>
            <summary>{item.question}</summary>
            <div className="help-faq-accordion__answer">
              <p>{item.answer}</p>
              <a href={item.href}>Read more</a>
            </div>
          </details>
        ))}
      </div>
      <p>
        <a href={role ? `/faqs?role=${role}` : "/faqs"}>
          {roleLabel ? `Browse all ${roleLabel} FAQs` : "Browse all FAQs"}
        </a>
      </p>
    </>
  );
};
