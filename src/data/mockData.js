/**
 * PolyLib - Static Mock Data for UI/UX Design System & Catalog Previews
 */

export const MOCK_BOOKS = [
  {
    id: 'book-1',
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    category: 'Computer Science',
    isbn: '978-0132350884',
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop&q=80',
    rating: 4.8,
    totalCopies: 8,
    availableCopies: 3,
    publisher: 'Prentice Hall',
    publishYear: 2008,
    description: 'Even bad code can function. But if code isn’t clean, it can bring a development organization to its knees. Every year, countless hours and significant resources are lost because of poorly written code.',
    location: 'Shelf CS-104',
    status: 'available'
  },
  {
    id: 'book-2',
    title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
    author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    category: 'Software Engineering',
    isbn: '978-0201633610',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80',
    rating: 4.9,
    totalCopies: 5,
    availableCopies: 0,
    publisher: 'Addison-Wesley',
    publishYear: 1994,
    description: 'Capturing a wealth of experience about the design of object-oriented software, four top-notch designers present a catalog of simple and succinct solutions to commonly occurring design problems.',
    location: 'Shelf CS-202',
    status: 'borrowed'
  },
  {
    id: 'book-3',
    title: 'Artificial Intelligence: A Modern Approach (4th Edition)',
    author: 'Stuart Russell & Peter Norvig',
    category: 'Artificial Intelligence',
    isbn: '978-0134610993',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80',
    rating: 4.9,
    totalCopies: 12,
    availableCopies: 6,
    publisher: 'Pearson',
    publishYear: 2020,
    description: 'The long-anticipated revision of this best-selling introduction to Artificial Intelligence explores the full breadth and depth of the field, with updated coverage of machine learning, deep learning, and robotics.',
    location: 'Shelf AI-301',
    status: 'available'
  },
  {
    id: 'book-4',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    category: 'Database Systems',
    isbn: '978-1491903070',
    coverImage: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=500&auto=format&fit=crop&q=80',
    rating: 4.95,
    totalCopies: 10,
    availableCopies: 2,
    publisher: 'O’Reilly Media',
    publishYear: 2017,
    description: 'Data is at the center of many challenges in system design today. Difficult issues such as scalability, consistency, reliability, efficiency, and maintainability need to be figured out.',
    location: 'Shelf DB-101',
    status: 'available'
  },
  {
    id: 'book-5',
    title: 'Introduction to Algorithms (4th Edition)',
    author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest',
    category: 'Algorithms',
    isbn: '978-0262046305',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&auto=format&fit=crop&q=80',
    rating: 4.85,
    totalCopies: 15,
    availableCopies: 1,
    publisher: 'MIT Press',
    publishYear: 2022,
    description: 'A comprehensive update of the leading algorithms text, with new material on matchings in bipartite graphs, online algorithms, machine learning, and other topics.',
    location: 'Shelf AL-401',
    status: 'available'
  },
  {
    id: 'book-6',
    title: 'The Pragmatic Programmer: Your Journey To Mastery',
    author: 'David Thomas & Andrew Hunt',
    category: 'Software Engineering',
    isbn: '978-0135957059',
    coverImage: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=500&auto=format&fit=crop&q=80',
    rating: 4.7,
    totalCopies: 6,
    availableCopies: 0,
    publisher: 'Addison-Wesley',
    publishYear: 2019,
    description: 'Written as a series of self-contained sections and filled with entertaining anecdotes, thoughtful examples, and interesting analogies, The Pragmatic Programmer illustrates the best approaches.',
    location: 'Shelf CS-105',
    status: 'borrowed'
  }
];

export const MOCK_CATEGORIES = [
  'All Categories',
  'Computer Science',
  'Software Engineering',
  'Artificial Intelligence',
  'Database Systems',
  'Algorithms',
  'Networking & Security',
  'Mathematics & Science'
];

export const MOCK_STATS = [
  {
    id: 'stat-1',
    title: 'Total Books in Catalog',
    value: '14,250',
    change: '+180 this month',
    trend: 'up',
    color: 'primary'
  },
  {
    id: 'stat-2',
    title: 'Active Book Loans',
    value: '1,842',
    change: '84 due this week',
    trend: 'neutral',
    color: 'secondary'
  },
  {
    id: 'stat-3',
    title: 'Registered Members',
    value: '3,890',
    change: '+12% student signup',
    trend: 'up',
    color: 'accent'
  },
  {
    id: 'stat-4',
    title: 'Overdue Fines Outstanding',
    value: '$245.50',
    change: '12 active fines',
    trend: 'down',
    color: 'warning'
  }
];

export const MOCK_RECENT_BORROWS = [
  {
    id: 'loan-101',
    bookTitle: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    memberName: 'Alex Rivera',
    memberEmail: 'alex.rivera@polylib.edu',
    borrowDate: '2026-07-10',
    dueDate: '2026-07-24',
    status: 'active'
  },
  {
    id: 'loan-102',
    bookTitle: 'Designing Data-Intensive Applications',
    memberName: 'Sophia Chen',
    memberEmail: 'sophia.c@polylib.edu',
    borrowDate: '2026-06-28',
    dueDate: '2026-07-12',
    status: 'overdue'
  },
  {
    id: 'loan-103',
    bookTitle: 'Artificial Intelligence: A Modern Approach',
    memberName: 'Marcus Vance',
    memberEmail: 'marcus.v@polylib.edu',
    borrowDate: '2026-07-15',
    dueDate: '2026-07-29',
    status: 'active'
  },
  {
    id: 'loan-104',
    bookTitle: 'Introduction to Algorithms',
    memberName: 'Emma Watson',
    memberEmail: 'emma.w@polylib.edu',
    borrowDate: '2026-07-01',
    dueDate: '2026-07-15',
    status: 'returned'
  }
];
