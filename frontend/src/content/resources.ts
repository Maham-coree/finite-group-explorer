export type ResourceTopic =
  | "fundamentals"
  | "cyclic"
  | "abelian"
  | "permutations"
  | "dihedral"
  | "cayley";

export type VideoResource = {
  id: string;
  title: string;
  channel: string;
  channelUrl: string;
  duration: string;
  topic: ResourceTopic;
  videoId: string;
};

export type PdfResource = {
  title: string;
  description: string;
  topic: ResourceTopic;
  href: string;
};

export const resourceTopics: Array<{ id: ResourceTopic; label: string }> = [
  { id: "fundamentals", label: "Group fundamentals" },
  { id: "cyclic", label: "Cyclic groups" },
  { id: "abelian", label: "Abelian groups" },
  { id: "permutations", label: "Permutation groups" },
  { id: "dihedral", label: "Dihedral groups" },
  { id: "cayley", label: "Cayley tables" },
];

export const videos: VideoResource[] = [
  {
    id: "group-definition",
    title: "Group Definition (expanded) - Abstract Algebra",
    channel: "Socratica",
    channelUrl: "https://www.youtube.com/@Socratica",
    duration: "11:15",
    topic: "fundamentals",
    videoId: "g7L_r6zw4-c",
  },
  {
    id: "cyclic-groups",
    title: "Cyclic Groups (Abstract Algebra)",
    channel: "Socratica",
    channelUrl: "https://www.youtube.com/@Socratica",
    duration: "5:01",
    topic: "cyclic",
    videoId: "8A84sA1YuPw",
  },
  {
    id: "abelian-groups",
    title: "Group Theory | Examples Of Group & Abelian Group | Discrete Mathematics",
    channel: "Dr.Gajendra Purohit",
    channelUrl: "https://www.youtube.com/@gajendrapurohit",
    duration: "39:59",
    topic: "abelian",
    videoId: "BnE_MJaU8BQ",
  },
  {
    id: "symmetric-groups",
    title: "Symmetric Groups (Abstract Algebra)",
    channel: "Socratica",
    channelUrl: "https://www.youtube.com/@Socratica",
    duration: "5:30",
    topic: "permutations",
    videoId: "3aNeCWRjh8I",
  },
  {
    id: "dihedral-group",
    title: "Dihedral Group (Abstract Algebra)",
    channel: "Socratica",
    channelUrl: "https://www.youtube.com/@Socratica",
    duration: "4:17",
    topic: "dihedral",
    videoId: "rPh7EQPSaO4",
  },
  {
    id: "cayley-tables",
    title: "Group Multiplication Tables | Cayley Tables (Abstract Algebra)",
    channel: "Socratica",
    channelUrl: "https://www.youtube.com/@Socratica",
    duration: "7:32",
    topic: "cayley",
    videoId: "BwHspSCXFNM",
  },
];

export const pdfNotes: PdfResource[] = [
  {
    title: "Group Theory Fundamentals",
    description: "Group axioms, identity and inverse properties, and a worked example.",
    topic: "fundamentals",
    href: "/resources/pdfs/group-fundamentals.pdf",
  },
  {
    title: "Cyclic Groups",
    description: "Element orders, generators, modular arithmetic, and Euler's phi function.",
    topic: "cyclic",
    href: "/resources/pdfs/cyclic-groups.pdf",
  },
  {
    title: "Abelian Groups",
    description: "Commutativity, direct products, element orders, and classification.",
    topic: "abelian",
    href: "/resources/pdfs/abelian-groups.pdf",
  },
  {
    title: "Permutation Groups",
    description: "Composition, cycle notation, inverses, order, and parity.",
    topic: "permutations",
    href: "/resources/pdfs/permutation-groups.pdf",
  },
  {
    title: "Dihedral Groups",
    description: "Rotations, reflections, group relations, and element orders.",
    topic: "dihedral",
    href: "/resources/pdfs/dihedral-groups.pdf",
  },
  {
    title: "Cayley Tables and Group Properties",
    description: "Read operation tables to locate identity, inverses, and structure.",
    topic: "cayley",
    href: "/resources/pdfs/cayley-tables.pdf",
  },
];

export type FormulaSheet = {
  topic: ResourceTopic;
  title: string;
  formulas: string[];
  definitions: string[];
  example: string;
};

export const formulaSheets: FormulaSheet[] = [
  {
    topic: "fundamentals",
    title: "Group fundamentals",
    formulas: [
      "Closure: a, b in G implies ab in G",
      "Associativity: (ab)c = a(bc)",
      "Identity: ea = ae = a",
      "Inverse: for each a, there is a^-1 with aa^-1 = a^-1a = e",
    ],
    definitions: [
      "A group is a set with an associative binary operation, an identity, and an inverse for every element; closure is part of the binary operation.",
      "An abelian group also satisfies ab = ba for every pair of elements.",
    ],
    example: "In (Z, +), the identity is 0 and the inverse of 7 is -7.",
  },
  {
    topic: "cyclic",
    title: "Cyclic groups",
    formulas: [
      "ord(a in Z_n) = n / gcd(a, n)",
      "a generates Z_n iff gcd(a, n) = 1",
      "phi(n) = n * product(1 - 1/p), over distinct primes p dividing n",
      "A cyclic group of order n has phi(n) generators",
    ],
    definitions: [
      "A group is cyclic if one element g generates every element: G = <g>.",
      "The order of an element is the least positive number of repeated operations that returns to the identity.",
    ],
    example: "In Z_12, ord(8) = 12/gcd(8,12) = 3; the generators are 1, 5, 7, and 11.",
  },
  {
    topic: "abelian",
    title: "Abelian groups",
    formulas: [
      "Abelian: ab = ba for all a, b in G",
      "|G x H| = |G| * |H|",
      "ord((g,h)) = lcm(ord(g), ord(h))",
      "Every finite abelian group is a product of cyclic prime-power groups",
    ],
    definitions: [
      "The direct product G x H uses ordered pairs and operates coordinate by coordinate.",
      "An isomorphism preserves the operation, identity, inverses, and element orders.",
    ],
    example: "In Z_4 x Z_6, (2,1) has order lcm(2,6) = 6.",
  },
  {
    topic: "permutations",
    title: "Permutation groups",
    formulas: [
      "(sigma o tau)(x) = sigma(tau(x)); apply tau first",
      "(sigma o tau)^-1 = tau^-1 o sigma^-1",
      "ord(sigma) = lcm of the lengths of its disjoint cycles",
      "sign(sigma) = (-1)^(number of transpositions); even sign is +1",
    ],
    definitions: [
      "A permutation is a bijection from a set to itself; S_n is the group of all permutations of n objects.",
      "A permutation is even or odd according to whether it is a product of an even or odd number of transpositions.",
    ],
    example: "(1 2 3)(4 5) has order lcm(3,2) = 6 and is odd.",
  },
  {
    topic: "dihedral",
    title: "Dihedral groups",
    formulas: [
      "D_n = {1, r, ..., r^(n-1), s, sr, ..., sr^(n-1)}",
      "|D_n| = 2n for a regular n-gon",
      "r^n = 1, s^2 = 1, and srs = r^-1",
      "ord(r^k) = n/gcd(n,k); every reflection has order 2",
    ],
    definitions: [
      "D_n is the symmetry group of a regular n-gon, with n rotations and n reflections.",
      "Use the convention that n >= 3 and D_n has order 2n.",
    ],
    example: "In D_6, r^2 has order 6/gcd(6,2) = 3, while each reflection squares to the identity.",
  },
];

export const moduleResources: Record<string, { videoId: string; noteHref: string; topic: ResourceTopic }> = {
  cyclic: { videoId: "cyclic-groups", noteHref: "/resources/pdfs/cyclic-groups.pdf", topic: "cyclic" },
  abelian: { videoId: "abelian-groups", noteHref: "/resources/pdfs/abelian-groups.pdf", topic: "abelian" },
  permutations: { videoId: "symmetric-groups", noteHref: "/resources/pdfs/permutation-groups.pdf", topic: "permutations" },
  dihedral: { videoId: "dihedral-group", noteHref: "/resources/pdfs/dihedral-groups.pdf", topic: "dihedral" },
  cayley: { videoId: "cayley-tables", noteHref: "/resources/pdfs/cayley-tables.pdf", topic: "cayley" },
};
