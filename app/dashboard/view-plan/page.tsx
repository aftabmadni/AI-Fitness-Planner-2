"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Loader2, Copy, Download, Calendar, Dumbbell, Utensils } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Navbar } from "@/components/navbar"
import { useToast } from "@/components/ui/use-toast"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import Markdown from "react-markdown"
import { error } from "console"
import * as XLSX from "xlsx"
import { saveAs } from "file-saver"


interface Plan {
  dietPlan: string
  workoutPlan: string
}

export default function ViewPlanPage() {
  //    try{
  // console.log("hi");
  // const storedPlan = localStorage.getItem("fitnessPlan")
  //     const storedData = localStorage.getItem("fitnessData")

  //     console.log("Raw storedPlan:", storedPlan);
  //     console.log("Raw storedData:", storedData);

  //     }catch  (err) {
  //       console.error("Error in useEffect:", err)
  //     }

  const [plan, setPlan] = useState<Plan | null>(null)
  const [userData, setUserData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { status } = useSession()
  const { toast } = useToast()

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
      return
    }


    try {
      const storedPlan = localStorage.getItem("fitnessPlan")
      const storedData = localStorage.getItem("fitnessData")

      if (storedPlan) setPlan(JSON.parse(storedPlan))
      if (storedData) setUserData(JSON.parse(storedData))
    } catch (err) {
      console.error("Failed to parse localStorage items", err)
      toast({
        title: "Error",
        description: "Failed to load your saved fitness plan. Try creating a new one.",
        variant: "destructive",
      })
    }

    // Retrieve the plan from localStorage
    const storedPlan = localStorage.getItem("fitnessPlan")
    const storedData = localStorage.getItem("fitnessData")

    console.log("Raw storedPlan:", storedPlan);
    console.log("Raw storedData:", storedData);

    if (storedPlan) {
      setPlan(JSON.parse(storedPlan))
    }

    if (storedData) {
      setUserData(JSON.parse(storedData))
    }

    setLoading(false)
  }, [status, router])

  const handleCopyPlan = (type: "diet" | "workout") => {
    if (!plan) return

    const content = type === "diet" ? plan.dietPlan : plan.workoutPlan
    navigator.clipboard.writeText(content)
    toast({
      title: "Copied to clipboard",
      description: `Your ${type} plan has been copied to the clipboard.`,
    })
  }

  if (loading || status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  function renderPlanAsTable(planText: string) {
    console.log(planText)
    console.log();

    const lines = planText.split('\n').filter(Boolean)

    return (
      <table className="w-full text-left border border-gray-300 dark:border-gray-700">
        <thead>
          <tr className="bg-muted">
            <th className="p-2 border-b border-gray-300 dark:border-gray-700">Time/Meal</th>
            <th className="p-2 border-b border-gray-300 dark:border-gray-700">Details</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => {
            const [timeOrMeal, ...rest] = line.split(':')
            const details = rest.join(':').trim()

            return (
              <tr key={index}>
                <td className="p-2 border-b border-gray-200 dark:border-gray-700 font-medium">
                  {timeOrMeal}
                </td>
                <td className="p-2 border-b border-gray-200 dark:border-gray-700">
                  {details}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    )
  }

  // function renderCsvAsTable(csvText: string) {
  //   // Split the CSV text into lines and filter out empty lines
  //   const lines = csvText.trim().split('\n').filter(Boolean)

  //   if (lines.length === 0) {
  //     return <p>No data available</p>
  //   }

  //   // The first line is the header row
  //   const headers = lines[0].split(',')

  //   // Remaining lines are data rows
  //   const rows = lines.slice(1)

  //   return (
  //     <table className="w-full text-left border border-gray-300 dark:border-gray-700">
  //       <thead>
  //         <tr className="bg-muted">
  //           {headers.map((header, idx) => (
  //             <th
  //               key={idx}
  //               className="p-2 border-b border-gray-300 dark:border-gray-700"
  //             >
  //               {header.trim()}
  //             </th>
  //           ))}
  //         </tr>
  //       </thead>
  //       <tbody>
  //         {rows.map((row, rowIndex) => {
  //           const columns = row.split(',')
  //           return (
  //             <tr key={rowIndex}>
  //               {columns.map((col, colIndex) => (
  //                 <td
  //                   key={colIndex}
  //                   className="p-2 border-b border-gray-200 dark:border-gray-700"
  //                 >
  //                   {col.trim()}
  //                 </td>
  //               ))}
  //             </tr>
  //           )
  //         })}
  //       </tbody>
  //     </table>
  //   )
  // }

  const handleDownloadPlan = (type: "diet" | "workout") => {
    if (!plan) return

    const content = type === "diet" ? plan.dietPlan : plan.workoutPlan
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)

    const link = document.createElement("a")
    link.href = url
    link.download = `${type}_plan.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url) // Free memory

    toast({
      title: "Download started",
      description: `Your ${type} plan is being downloaded.`,
    })
  }

const handleDownloadExcel = (type: "diet" | "workout") => {
  if (!plan) return;

  const csvString = type === "diet" ? plan.dietPlan : plan.workoutPlan;

  // Parse the CSV string into a workbook
  const workbookFromCSV = XLSX.read(csvString, { type: "string" });

  // Convert the first sheet back into a worksheet (optional rename)
  const worksheet = workbookFromCSV.Sheets[workbookFromCSV.SheetNames[0]];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `${type}-plan`);

  // Write to Excel buffer
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, `${type}_plan.xlsx`);
};








  // function renderCsvAsTable(csvText: string) {
  //   const lines = csvText.trim().split('\n').filter(Boolean)

  //   if (lines.length === 0) {
  //     return <p>No data available</p>
  //   }

  //   const headers = lines[0].split(',')
  //   // Split rows and filter out invalid rows with less than expected columns (6 here)
  //   const rows = lines.slice(1)
  //     .map(line => line.split(','))
  //     .filter(row => row.length >= 6)

  //   // Group rows by Week and then Day (Week=0, Day=1)
  //   const groupedData: Record<string, Record<string, string[][]>> = {}

  //   for (const row of rows) {
  //     if (row.length < 2) continue // Defensive check

  //     const week = row[0].trim()
  //     const day = row[1].trim()

  //     if (!groupedData[week]) groupedData[week] = {}
  //     if (!groupedData[week][day]) groupedData[week][day] = []
  //     groupedData[week][day].push(row)
  //   }

  //   const allRows: JSX.Element[] = []
  //   let rowIndex = 0

  //   for (const week of Object.keys(groupedData)) {
  //     const days = groupedData[week]

  //     // Total rows for the whole week (for rowSpan of Week cell)
  //     const totalRowsInWeek = Object.values(days).reduce(
  //       (acc, dayRows) => acc + dayRows.length,
  //       0
  //     )

  //     let weekRowRendered = false

  //     for (const day of Object.keys(days)) {
  //       const dayRows = days[day]

  //       // Sort dayRows so Snack comes before Dinner
  //       dayRows.sort((a, b) => {
  //         const mealOrder = ['Breakfast', 'Lunch', 'Snack', 'Dinner']
  //         return mealOrder.indexOf(a[2].trim()) - mealOrder.indexOf(b[2].trim())
  //       })

  //       // Track previous portion size and calories to avoid repeating values in consecutive rows
  //       let prevPortion = ''
  //       let prevCalories = ''

  //       for (let i = 0; i < dayRows.length; i++) {
  //         const row = dayRows[i]

  //         allRows.push(
  //           <tr key={rowIndex++}>
  //             {/* Week cell: only once per week group, rowspan covers all week rows */}
  //             {!weekRowRendered && i === 0 && day === Object.keys(days)[0] && (
  //               <td
  //                 rowSpan={totalRowsInWeek}
  //                 className="p-2 border-b border-gray-200 dark:border-gray-700 text-center font-semibold align-middle"
  //               >
  //                 {week}
  //               </td>
  //             )}

  //             {/* Day cell: only once per day group, rowspan covers all meals of that day */}
  //             {i === 0 && (
  //               <td
  //                 rowSpan={dayRows.length}
  //                 className="p-2 border-b border-gray-200 dark:border-gray-700 text-center font-semibold align-middle"
  //               >
  //                 {day}
  //               </td>
  //             )}

  //             {/* Meal */}
  //             <td className="p-2 border-b border-gray-200 dark:border-gray-700">
  //               {row[2].trim()}
  //             </td>

  //             {/* Food Items */}
  //             <td className="p-2 border-b border-gray-200 dark:border-gray-700">
  //               {row[3].trim()}
  //             </td>

  //             {/* Portion Size - hide repeated consecutive values */}
  //             <td className="p-2 border-b border-gray-200 dark:border-gray-700">
  //               {row[4].trim() === prevPortion ? '' : (prevPortion = row[4].trim())}
  //             </td>

  //             {/* Calories - hide repeated consecutive values */}
  //             <td className="p-2 border-b border-gray-200 dark:border-gray-700">
  //               {row[5].trim() === prevCalories ? '' : (prevCalories = row[5].trim())}
  //             </td>
  //           </tr>
  //         )

  //         if (!weekRowRendered && i === 0 && day === Object.keys(days)[0]) {
  //           weekRowRendered = true
  //         }
  //       }
  //     }
  //   }

  //   // Final merged row at the bottom without duplicates
  //   const finalRow = (
  //     <tr key="final">
  //       <td
  //         colSpan={headers.length}
  //         className="p-2 text-center font-semibold border-t border-gray-400 dark:border-gray-600"
  //       >
  //         End of Weekly Diet Plan
  //       </td>
  //     </tr>
  //   )

  //   return (
  //     <table className="w-full text-left border border-gray-300 dark:border-gray-700">
  //       <thead>
  //         <tr className="bg-muted">
  //           {headers.map((header, idx) => (
  //             <th
  //               key={idx}
  //               className="p-2 border-b border-gray-300 dark:border-gray-700"
  //             >
  //               {header.trim()}
  //             </th>
  //           ))}
  //         </tr>
  //       </thead>
  //       <tbody>
  //         {allRows}
  //         {finalRow}
  //       </tbody>
  //     </table>
  //   )
  // }

  function renderCsvAsTable(csvText: string) {
  const lines = csvText.trim().split('\n').filter(Boolean)

  if (lines.length === 0) {
    return <p>No data available</p>
  }

  const headers = lines[0].split(',').map(h => h.trim())
  const rows = lines.slice(1)
    .map(line => line.split(','))
    .filter(row => row.length >= 6) // Assuming 6 is the minimum, but Notes (index 6) is optional

  // Group rows by Week and Day
  const groupedData: Record<string, Record<string, string[][]>> = {}

  for (const row of rows) {
    if (row.length < 2) continue // Defensive check

    const week = row[0].trim()
    const day = row[1].trim()

    if (!groupedData[week]) groupedData[week] = {}
    if (!groupedData[week][day]) groupedData[week][day] = []
    groupedData[week][day].push(row)
  }

  const allRows: JSX.Element[] = []
  let rowIndex = 0

  for (const week of Object.keys(groupedData)) {
    const days = groupedData[week]

    const totalRowsInWeek = Object.values(days).reduce(
      (acc, dayRows) => acc + dayRows.length,
      0
    )

    let weekRowRendered = false

    for (const day of Object.keys(days)) {
      const dayRows = days[day]

      // Sort dayRows so Snack comes before Dinner
      dayRows.sort((a, b) => {
        const mealOrder = ['Breakfast', 'Lunch', 'Snack', 'Dinner']
        return mealOrder.indexOf(a[2]?.trim()) - mealOrder.indexOf(b[2]?.trim())
      })

      let prevPortion = ''
      let prevCalories = ''

      for (let i = 0; i < dayRows.length; i++) {
        const row = dayRows[i]

        allRows.push(
          <tr key={rowIndex++}>
            {/* Week cell */}
            {!weekRowRendered && i === 0 && day === Object.keys(days)[0] && (
              <td
                rowSpan={totalRowsInWeek}
                className="p-2 border-b border-gray-200 dark:border-gray-700 text-center font-semibold align-middle"
              >
                {week}
              </td>
            )}

            {/* Day cell */}
            {i === 0 && (
              <td
                rowSpan={dayRows.length}
                className="p-2 border-b border-gray-200 dark:border-gray-700 text-center font-semibold align-middle"
              >
                {day}
              </td>
            )}

            {/* Meal */}
            <td className="p-2 border-b border-gray-200 dark:border-gray-700">
              {row[2]?.trim() || ''}
            </td>

            {/* Food Items */}
            <td className="p-2 border-b border-gray-200 dark:border-gray-700">
              {row[3]?.trim() || ''}
            </td>

            {/* Portion Size */}
            <td className="p-2 border-b border-gray-200 dark:border-gray-700">
              {row[4]?.trim() === prevPortion ? '' : (prevPortion = row[4]?.trim())}
            </td>

            {/* Calories */}
            <td className="p-2 border-b border-gray-200 dark:border-gray-700">
              {row[5]?.trim() === prevCalories ? '' : (prevCalories = row[5]?.trim())}
            </td>

            {/* Notes */}
            <td className="p-2 border-b border-gray-200 dark:border-gray-700">
              {row[6]?.trim() || ''}
            </td>
          </tr>
        )

        if (!weekRowRendered && i === 0 && day === Object.keys(days)[0]) {
          weekRowRendered = true
        }
      }
    }
  }

  const finalRow = (
    <tr key="final">
      <td
        colSpan={headers.length}
        className="p-2 text-center font-semibold border-t border-gray-400 dark:border-gray-600"
      >
        End of Weekly Diet Plan
      </td>
    </tr>
  )

  return (
    <table className="w-full text-left border border-gray-300 dark:border-gray-700">
      <thead>
        <tr className="bg-muted">
          {headers.map((header, idx) => (
            <th
              key={idx}
              className="p-2 border-b border-gray-300 dark:border-gray-700"
            >
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {allRows}
        {finalRow}
      </tbody>
    </table>
  )
}





  if (!plan) {
    return (
      <>
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Alert variant="destructive" className="mb-6">
            <AlertTitle>No Plan Found</AlertTitle>
            <AlertDescription>
              Please go to the New Plan page to generate a fitness plan first.
              <div className="mt-4">
                <Button asChild>
                  <a href="/dashboard/new-plan">Create New Plan</a>
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </main>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Your Fitness Plan</h1>
          <p className="text-muted-foreground mt-2">
            Here's your personalized workout and diet plan based on your goals and preferences.
          </p>
        </div>

        {userData && (
          <Card className="mb-8 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <CardHeader>
              <CardTitle>Plan Overview</CardTitle>
              <CardDescription>
                {userData.numberOfWeeks} week {userData.workoutType} workout with {userData.dietType} diet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Duration</p>
                    <p className="text-sm text-muted-foreground">{userData.numberOfWeeks} weeks</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Dumbbell className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Workout Focus</p>
                    <p className="text-sm text-muted-foreground">{userData.workoutType}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Utensils className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Diet Type</p>
                    <p className="text-sm text-muted-foreground">{userData.dietType}</p>
                  </div>
                </div>
              </div>

              <Accordion type="single" collapsible className="mt-4">
                <AccordionItem value="details">
                  <AccordionTrigger>View Detailed Information</AccordionTrigger>
                  <AccordionContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p>
                          <strong>Current Weight:</strong> {userData.currentWeight} kg
                        </p>
                        <p>
                          <strong>Target Weight:</strong> {userData.targetWeight} kg
                        </p>
                        <p>
                          <strong>Age:</strong> {userData.age}
                        </p>
                        <p>
                          <strong>Gender:</strong> {userData.gender}
                        </p>
                      </div>
                      <div>
                        {userData.dietaryRestrictions && (
                          <p>
                            <strong>Dietary Restrictions:</strong> {userData.dietaryRestrictions}
                          </p>
                        )}
                        {userData.healthConditions && (
                          <p>
                            <strong>Health Conditions:</strong> {userData.healthConditions}
                          </p>
                        )}
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="diet" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="diet" className="flex items-center gap-2">
              <Utensils className="h-4 w-4" />
              Diet Plan
            </TabsTrigger>
            <TabsTrigger value="workout" className="flex items-center gap-2">
              <Dumbbell className="h-4 w-4" />
              Workout Plan
            </TabsTrigger>
          </TabsList>

          <TabsContent value="diet">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Your Personalized Diet Plan</CardTitle>
                  <CardDescription>Follow this diet plan to achieve your fitness goals</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={() => handleCopyPlan("diet")}>
                    <Copy className="h-4 w-4" />
                    <span className="sr-only">Copy diet plan</span>
                  </Button>
                  {/* <Button variant="outline" size="icon">
                    <Download className="h-4 w-4" />
                    <span className="sr-only">Download diet plan</span>
                  </Button> */}
                  <Button
                    onClick={() => handleDownloadExcel("diet")}
                    variant="secondary"
                    className="ml-2"
                  >
                    <Download className="mr-2 h-4 w-4" /> Download Diet Plan
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="prose dark:prose-invert max-w-none">
                {/* <Markdown>{plan.dietPlan}</Markdown> */}
                {/* {renderPlanAsTable(plan.dietPlan)} */}
                {renderCsvAsTable(plan.dietPlan)}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workout">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Your Personalized Workout Plan</CardTitle>
                  <CardDescription>Follow this workout plan to achieve your fitness goals</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={() => handleCopyPlan("workout")}>
                    <Copy className="h-4 w-4" />
                    <span className="sr-only">Copy workout plan</span>
                  </Button>
                  {/* <Button variant="outline" size="icon">
                    <Download className="h-4 w-4" />
                    <span className="sr-only">Download workout plan</span>
                  </Button> */}
                  <Button
                    onClick={() => handleDownloadExcel("workout")}
                    variant="secondary"
                    className="ml-2"
                  >
                    <Download className="mr-2 h-4 w-4" /> Download Workout Plan
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="prose dark:prose-invert max-w-none">
                {/* <Markdown>{plan.workoutPlan}</Markdown> */}
                {/* {renderPlanAsTable(plan.workoutPlan)} */}
                {renderCsvAsTable(plan.workoutPlan)}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-8 flex justify-center">
          <Button asChild>
            <a href="/dashboard/chat">Chat with AI Assistant</a>
          </Button>
        </div>
      </main>
    </>
  )
}
