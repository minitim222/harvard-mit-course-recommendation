import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"
import { searchCourses, getRandomCourses, getCourseByKey, getAllCourses } from "./courseDatabase.js"

export const configSchema = z.object({
	debug: z.boolean().default(false).describe("Enable debug logging"),
})

export default function createServer({
	config,
}: {
	config: z.infer<typeof configSchema>
}) {
	const server = new McpServer({
		name: "Harvard Course Advisor",
		version: "1.0.0",
	})

	// Tool 1: Search courses - simple and direct
	server.registerTool(
		"search_courses",
		{
			title: "Search Harvard Courses",
			description: "Search the Harvard course catalog. Searches course codes, titles, and instructor names. Returns all matching courses.",
			inputSchema: {
				query: z.string().describe("Search term (e.g., 'Python', 'CS50', 'machine learning', 'David Malan')"),
			},
		},
		async ({ query }) => {
			const results = searchCourses(query)
			
			if (results.length === 0) {
				return {
					content: [{
						type: "text",
						text: `No courses found matching "${query}".`
					}],
				}
			}
			
			let response = `Found ${results.length} course(s):\n\n`
			
			results.forEach((course, i) => {
				response += `${i + 1}. ${course.code}: ${course.title}\n`
				if (course.instructors.length > 0) {
					response += `   Instructors: ${course.instructors.join(', ')}\n`
				}
				response += '\n'
			})
			
			return {
				content: [{ type: "text", text: response }],
			}
		}
	)

	// Tool 2: Get random courses
	server.registerTool(
		"random_courses",
		{
			title: "Get Random Courses",
			description: "Get a random selection of courses from the catalog. Useful for exploration.",
			inputSchema: {
				count: z.number().min(1).max(20).default(5).describe("Number of random courses"),
			},
		},
		async ({ count }) => {
			const results = getRandomCourses(count)
			
			let response = `${count} random courses:\n\n`
			
			results.forEach((course, i) => {
				response += `${i + 1}. ${course.code}: ${course.title}\n`
				if (course.instructors.length > 0) {
					response += `   ${course.instructors.join(', ')}\n`
				}
				response += '\n'
			})
			
			return {
				content: [{ type: "text", text: response }],
			}
		}
	)

	// Tool 3: Get course by key
	server.registerTool(
		"get_course_details",
		{
			title: "Get Course Details",
			description: "Get detailed information about a specific course using its class key",
			inputSchema: {
				classKey: z.string().describe("The course class key"),
			},
		},
		async ({ classKey }) => {
			const course = getCourseByKey(classKey)
			
			if (!course) {
				return {
					content: [{
						type: "text",
						text: `Course with key "${classKey}" not found.`
					}],
				}
			}
			
			let response = `${course.code}: ${course.title}\n\n`
			if (course.instructors.length > 0) {
				response += `Instructors: ${course.instructors.join(', ')}\n`
			}
			response += `Class Key: ${course.classKey}\n`
			
			return {
				content: [{ type: "text", text: response }],
			}
		}
	)

	// Tool 4: Get catalog statistics
	server.registerTool(
		"catalog_stats",
		{
			title: "Get Catalog Statistics",
			description: "Get statistics about the Harvard course catalog (total courses, instructors, etc.)",
			inputSchema: {},
		},
		async () => {
			const all = getAllCourses()
			const instructorSet = new Set<string>()
			all.forEach(c => c.instructors.forEach(i => instructorSet.add(i)))
			
			const response = `Harvard Course Catalog:
- Total Courses: ${all.length}
- Total Instructors: ${instructorSet.size}

Use search_courses to find specific courses.`
			
			return {
				content: [{ type: "text", text: response }],
			}
		}
	)

	return server.server
}