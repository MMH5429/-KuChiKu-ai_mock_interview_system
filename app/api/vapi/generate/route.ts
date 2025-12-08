import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

export async function POST(request: Request) {
    const { type, role, level, techstack, amount, userid } = await request.json();

    try {
        const { text: questions } = await generateText({
            model: google("gemini-2.0-flash-001"),
            prompt: `Prepare questions for a job interview.
        The job role is ${role}.
        The job experience level is ${level}.
        The tech stack used in the job is: ${techstack}.
        The focus between behavioural and technical questions should lean towards: ${type}.
        The amount of questions required is: ${amount}.
        Please return only the questions, without any additional text.
        The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
        Return the questions formatted like this:
        ["Question 1", "Question 2", "Question 3"]

        Thank you! <3
    `,
        });

        const interview = {
            role: role,
            type: type,
            level: level,
            techstack: techstack.split(","),
            questions: JSON.parse(questions),
            userId: userid,
            finalized: true,
            coverImage: getRandomInterviewCover(),
            createdAt: new Date().toISOString(),
        };

        await db.collection("interviews").add(interview);

        return Response.json({ success: true }, { status: 200 });
    } catch (error) {
        console.error("Error:", error);
        return Response.json({ success: false, error: error }, { status: 500 });
    }
}

export async function GET() {
    return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
}
// import OpenAI from "openai";
// import { db } from "@/firebase/admin";
// import { getRandomInterviewCover } from "@/lib/utils";
//
// const client = new OpenAI({
//     apiKey: process.env.OPENAI_API_KEY,
// });
//
// export async function POST(request: Request) {
//     const { type, role, level, techstack, amount, userid } = await request.json();
//
//     try {
//         const prompt = `
//       Prepare ${amount} interview questions.
//       Job Role: ${role}
//       Experience Level: ${level}
//       Tech Stack: ${techstack}
//       Focus: ${type} (technical, behavioral, or mixed)
//
//       Requirements:
//       - Only output the questions.
//       - Use clean readable text.
//       - No *, /, emojis, or special characters.
//       - Format strictly as a JSON array:
//         ["Question 1", "Question 2", "Question 3"]
//     `;
//
//         const completion = await client.chat.completions.create({
//             model: "gpt-4o-mini",
//             messages: [
//                 { role: "system", content: "You generate interview questions in JSON array format." },
//                 { role: "user", content: prompt },
//             ],
//             temperature: 0.7,
//         });
//
//         const questionsRaw = completion.choices[0].message.content || "[]";
//         const questions = JSON.parse(questionsRaw);
//
//         const interview = {
//             role,
//             type,
//             level,
//             techstack: techstack.split(","),
//             questions,
//             userId: userid,
//             finalized: true,
//             coverImage: getRandomInterviewCover(),
//             createdAt: new Date().toISOString(),
//         };
//
//         await db.collection("interviews").add(interview);
//
//         return Response.json({ success: true }, { status: 200 });
//
//     } catch (error) {
//         console.error("Error in generator:", error);
//         return Response.json({ success: false, error: error instanceof Error ? error.message : error }, { status: 500 });
//     }
// }
//
// export async function GET() {
//     return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
// }
