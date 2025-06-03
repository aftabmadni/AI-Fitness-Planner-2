import { groq } from "@ai-sdk/groq"
import { generateText } from "ai"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const {
      workoutType,
      dietType,
      currentWeight,
      targetWeight,
      dietaryRestrictions,
      healthConditions,
      age,
      gender,
      numberOfWeeks,
      additionalComments,
    } = await req.json()

    // Construct the prompt for the AI
//     const prompt = `
// You are a fitness and diet planner. Using the following inputs, create two detailed plans:
// 1. A diet plan table listing day-to-day food intake for ${numberOfWeeks} weeks.
// 2. A workout plan table listing day-to-day exercises for ${numberOfWeeks} weeks.

// Inputs:
// - Workout type: ${workoutType}
// - Diet type: ${dietType}
// - Current weight: ${currentWeight} kg
// - Target weight: ${targetWeight} kg
// - Dietary restrictions: ${dietaryRestrictions || "None"}
// - Health conditions: ${healthConditions || "None"}
// - Age: ${age}
// - Gender: ${gender}
// - Other instructions: ${additionalComments || "None"}

// Format your response in Markdown with proper tables. Make sure to:

// 1. Start with a brief introduction explaining the plan
// 2. For the diet plan:
//    - Create a table with columns: Day, Meal, Food Items, Portion Size, Calories
//    - Use proper Markdown table syntax with | and - characters
//    - Include a header row with column names
//    - List meals for each day of the week, repeated for ${numberOfWeeks} weeks
//    - Include specific portion sizes and calorie estimates

// 3. For the workout plan:
//    - Create a table with columns: Day, Exercise, Sets, Reps/Duration, Rest, Notes
//    - Use proper Markdown table syntax with | and - characters
//    - Include a header row with column names
//    - List exercises for each day of the week, repeated for ${numberOfWeeks} weeks
//    - Include rest days in the plan
//    - Add notes for proper form or modifications

// Example table format:
// | Day | Meal | Food Items | Portion Size | Calories |
// |-----|------|------------|--------------|----------|
// | Monday | Breakfast | Oatmeal with berries | 1 cup | 300 |

// Split your response into two clear sections: "DIET PLAN" and "WORKOUT PLAN".
// Each section should start with a brief description followed by the table.
// `
// const prompt = `
// You are a fitness and diet planner.Do not give any non-veg meal,food items give only veg Using the inputs below, create two detailed plans in CSV format:

// 1. DIET PLAN CSV with columns: Day,Meal,Food Items,Portion Size,Calories
// 2. WORKOUT PLAN CSV with columns: Day,Exercise,Sets,Reps/Duration,Rest,Notes

// Inputs:
// - Workout type: ${workoutType}
// - Diet type: ${dietType}
// - Current weight: ${currentWeight} kg
// - Target weight: ${targetWeight} kg
// - Dietary restrictions: ${dietaryRestrictions || "None"}
// - Health conditions: ${healthConditions || "None"}
// - Age: ${age}
// - Gender: ${gender}
// - Other instructions: ${additionalComments || "None"}

// Format your response as two CSV sections labeled "DIET PLAN" and "WORKOUT PLAN".
// Do not include Markdown tables, only raw CSV text.

// Example:

// DIET PLAN
// Week,Day,Meal,Food Items,Portion Size,Calories
// 1,Monday,Breakfast,Oatmeal with berries,1 cup spinach	|| 1/2 avocado || 1 medium tomato,300
// ...

// WORKOUT PLAN
// Week,Day,Exercise,Sets,Reps/Duration,Rest,Notes
// 1,Monday,Push-ups,3,12 reps,60s,Keep back straight
// ...
// `
const prompt = `
You are a fitness and diet planner. Only include strictly vegetarian food items.
Do NOT include any non-vegetarian ingredients such as meat, chicken, fish, seafood, or eggs in any meal.
Dairy and plant-based foods are allowed. Follow a pure vegetarian Indian diet preference if possible.

Using the inputs below, create two detailed plans in CSV format:

1. DIET PLAN CSV
   - Columns: Week,Day,Meal,Food Items,Portion Size,Calories
   - Generate for 4 weeks (Week 1 to Week 4)
   - Each week should include 7 days (Sunday to Saturday)
   - Each day must have at least 3 meals: Breakfast, Lunch, Dinner (you may include Snacks optionally)
   - Target total daily calorie intake should be around 2300 kcal
   - Only include vegetarian meals (no meat, fish, or eggs)
   - End this CSV section with a line: "***End of Weekly Diet Plan***"

2. WORKOUT PLAN CSV
   - Columns: Week,Day,Exercise,Sets,Reps/Duration,Rest,Notes
   - Generate for 4 weeks (Week 1 to Week 4)
   - Each week must include 7 days (Sunday to Saturday)
   - Include a mix of cardio, strength training, yoga, flexibility exercises, and rest days
   - Vary intensity and durations (20–45 minutes)
   - Make sure exercises are suitable for age and health condition

Inputs:
- Workout type: ${workoutType}
- Diet type: ${dietType}
- Current weight: ${currentWeight} kg
- Target weight: ${targetWeight} kg
- Dietary restrictions: ${dietaryRestrictions || "None"}
- Health conditions: ${healthConditions || "None"}
- Age: ${age}
- Gender: ${gender}
- Other instructions: ${additionalComments || "None"}

Format your response as two CSV sections labeled "DIET PLAN" and "WORKOUT PLAN".
Do not include Markdown tables or code blocks—only raw CSV text.

Example Start:

DIET PLAN  
Week,Day,Meal,Food Items,Portion Size,Calories  
1,Sunday,Breakfast,Oatmeal with almond milk and chia seeds,1 bowl,350  
...

WORKOUT PLAN  
Week,Day,Exercise,Sets,Reps/Duration,Rest,Notes  
1,Sunday,Brisk Walking,1,30 minutes,None,Maintain pace throughout  
...
`





    // Generate the plan using Groq's llama-3.3-70b-versatile model
    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"),
      prompt,
      maxTokens: 4000,
    })

    // Parse the response to separate diet and workout plans
    const dietPlanMatch = text.match(/DIET PLAN([\s\S]*?)(?=WORKOUT PLAN|$)/i)
    const workoutPlanMatch = text.match(/WORKOUT PLAN([\s\S]*?)$/i)

    const dietPlan = dietPlanMatch ? dietPlanMatch[1].trim() : "Diet plan not generated."
    const workoutPlan = workoutPlanMatch ? workoutPlanMatch[1].trim() : "Workout plan not generated."

    return NextResponse.json({ dietPlan, workoutPlan })
  } catch (error) {
    console.error("Error generating plan:", error)
    return NextResponse.json({ error: "Failed to generate plan" }, { status: 500 })
  }
}
