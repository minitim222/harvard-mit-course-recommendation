import coursesData from './data/courses.json' assert { type: 'json' };

export interface Course {
  classKey: string;
  code: string;
  title: string;
  instructors: string[];
}

// Load courses from JSON
const courses: Course[] = coursesData as Course[];

export function searchCourses(query: string): Course[] {
  const lowerQuery = query.toLowerCase();
  
  return courses.filter(course => {
    return (
      course.code?.toLowerCase().includes(lowerQuery) ||
      course.title?.toLowerCase().includes(lowerQuery) ||
      course.instructors?.some(i => i.toLowerCase().includes(lowerQuery))
    );
  });
}

export function getAllCourses(): Course[] {
  return courses;
}

export function getCourseByKey(classKey: string): Course | undefined {
  return courses.find(c => c.classKey === classKey);
}

export function getRandomCourses(count: number = 10): Course[] {
  const shuffled = [...courses].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getCoursesByInstructor(instructor: string): Course[] {
  const lowerInstructor = instructor.toLowerCase();
  return courses.filter(c => 
    c.instructors?.some(i => i.toLowerCase().includes(lowerInstructor))
  );
}

export function recommendCourses(keywords: string[]): Course[] {
  const lowerKeywords = keywords.map(k => k.toLowerCase());
  
  // Score each course based on keyword matches
  const scored = courses.map(course => {
    let score = 0;
    const searchText = `${course.code} ${course.title}`.toLowerCase();
    
    lowerKeywords.forEach(keyword => {
      if (searchText.includes(keyword)) {
        score++;
      }
    });
    
    return { course, score };
  });
  
  // Return top matches
  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(s => s.course)
    .slice(0, 10);
}