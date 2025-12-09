// import { generateText } from "ai";
// import { google } from "@ai-sdk/google";
//
// import { db } from "@/firebase/admin";
// import { getRandomInterviewCover } from "@/lib/utils";
//
// export async function POST(request: Request) {
//     const { type, role, level, techstack, amount, userid } = await request.json();
//
//     try {
//         const { text: questions } = await generateText({
//             model: google("gemini-2.0-flash-001"),
//             prompt: `Prepare questions for a job interview.
//         The job role is ${role}.
//         The job experience level is ${level}.
//         The tech stack used in the job is: ${techstack}.
//         The focus between behavioural and technical questions should lean towards: ${type}.
//         The amount of questions required is: ${amount}.
//         Please return only the questions, without any additional text.
//         The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
//         Return the questions formatted like this:
//         ["Question 1", "Question 2", "Question 3"]
//
//         Thank you! <3
//     `,
//         });
//
//         const interview = {
//             role: role,
//             type: type,
//             level: level,
//             techstack: techstack.split(","),
//             questions: JSON.parse(questions),
//             userId: userid,
//             finalized: true,
//             coverImage: getRandomInterviewCover(),
//             createdAt: new Date().toISOString(),
//         };
//
//         await db.collection("interviews").add(interview);
//
//         return Response.json({ success: true }, { status: 200 });
//     } catch (error) {
//         console.error("Error:", error);
//         return Response.json({ success: false, error: error }, { status: 500 });
//     }
// }
//
// export async function GET() {
//     return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
// }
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
// import { generateObject } from "ai";
// import { google } from "@ai-sdk/google";
// import { z } from "zod"; // 👈 New import for strict JSON validation
//
// // Keep your existing imports so database connection stays stable
// import { db } from "@/firebase/admin";
// import { getRandomInterviewCover } from "@/lib/utils";
//
// export const maxDuration = 30; // Allow longer timeout for Vercel
//
// export async function POST(request: Request) {
//     try {
//         const body = await request.json();
//         const { type, role, level, techstack, amount, userid } = body;
//
//         // ⚡ FIX 1: Switched to 'gemini-1.5-flash'
//         // This model has a much higher rate limit than 2.0-flash-001 and prevents 429 errors.
//
//         // ⚡ FIX 2: Used 'generateObject' instead of 'generateText'
//         // This forces Gemini to return perfect JSON. No more JSON.parse() errors.
//         const result = await generateObject({
//             model: google("gemini-1.5-flash"),
//
//             // We strip out conversational fluff to save tokens
//             system: `You are a technical interviewer. Generate ${amount || 5} ${level} ${type} interview questions for a ${role} using ${techstack}. Keep questions concise. No markdown.`,
//
//             prompt: "Generate questions now.",
//
//             // Strict schema defines exactly what we want back
//             schema: z.object({
//                 questions: z.array(z.string()),
//             }),
//         });
//
//         const questionsList = result.object.questions;
//
//         // Construct the interview object (Matching your existing database schema)
//         const interview = {
//             role: role,
//             type: type,
//             level: level,
//             // specific check to handle string vs array input safely
//             techstack: typeof techstack === 'string' ? techstack.split(",") : techstack,
//             questions: questionsList, // Already an array, no JSON.parse needed
//             userId: userid,
//             finalized: true,
//             coverImage: getRandomInterviewCover(),
//             createdAt: new Date().toISOString(),
//         };
//
//         // Use your existing Firebase Admin SDK method
//         await db.collection("interviews").add(interview);
//
//         // Return successful response
//         // VAPI looks for 'result' to speak, your frontend might look for 'success'
//         return Response.json({
//             success: true,
//             result: `I have generated ${questionsList.length} questions for the ${role} role.`
//         }, { status: 200 });
//
//     } catch (error) {
//         console.error("GENERATION_ERROR:", error);
//
//         // ⚡ FIX 3: Fail Gracefully
//         // We return a 200 status with a failure message so VAPI doesn't crash the call if the API hiccups.
//         return Response.json({
//             success: false,
//             result: "I am having trouble accessing the question database. Let's move on."
//         }, { status: 200 });
//     }
// }
//
// export async function GET() {
//     return Response.json({ success: true, data: "VAPI Generator Endpoint Ready" }, { status: 200 });
// }
// import { generateObject } from "ai";
// import { google } from "@ai-sdk/google";
// import { z } from "zod";
// import { db } from "@/firebase/admin";
// import { getRandomInterviewCover } from "@/lib/utils";
//
// export const maxDuration = 30;
//
// export async function POST(request: Request) {
//     try {
//         const body = await request.json();
//         const { type, role, level, techstack, amount, userid } = body;
//
//         // 1. Generate Questions
//         const result = await generateObject({
//             model: google("gemini-1.5-flash-001"),
//             schema: z.object({
//                 questions: z.array(z.string()),
//             }),
//             system: `You are a technical interviewer. Generate ${amount || 5} ${level} ${type} interview questions for a ${role} using ${techstack}. Keep questions concise. No markdown.`,
//             prompt: "Generate questions now.",
//         });
//
//         const questionsList = result.object.questions;
//
//         // 2. Prepare Data
//         const interview = {
//             role: role,
//             type: type,
//             level: level,
//             techstack: typeof techstack === 'string' ? techstack.split(",") : techstack,
//             questions: questionsList,
//             userId: userid,
//             finalized: true,
//             coverImage: getRandomInterviewCover(),
//             createdAt: new Date().toISOString(),
//         };
//
//         // 3. Write to Firebase
//         // ⚠️ THIS IS LIKELY WHERE IT FAILS
//         await db.collection("interviews").add(interview);
//
//         return Response.json({
//             success: true,
//             result: `I have generated ${questionsList.length} questions for the ${role} role.`
//         }, { status: 200 });
//
//     } catch (error: any) {
//         console.error("GENERATION_ERROR:", error);
//
//         // 🚨 DEBUG MODE: Sending the REAL error to Vapi so we can see it
//         return Response.json({
//             success: false,
//             result: `Error: ${error.message || "Unknown backend error"}`
//         }, { status: 200 });
//     }
// }
// import { generateObject } from "ai";
// import { google } from "@ai-sdk/google";
// import { z } from "zod";
// import { db } from "@/firebase/admin";
// import { getRandomInterviewCover } from "@/lib/utils";
//
// export const maxDuration = 30;
//
// export async function POST(request: Request) {
//     try {
//         const body = await request.json();
//         const { type, role, level, techstack, amount, userid } = body;
//
//         // ⚡ FIX 1: Use the correct model name '-001'
//         // This prevents "Model not found" errors
//         const result = await generateObject({
//             model: google("gemini-2.5-flash"),
//
//             // ⚡ FIX 2: Strict JSON Schema
//             // This prevents "JSON.parse" crashes
//             schema: z.object({
//                 questions: z.array(z.string()),
//             }),
//
//             system: `You are a technical interviewer. Generate ${amount || 5} ${level} ${type} interview questions for a ${role} using ${techstack}. Keep questions concise. No markdown.`,
//
//             prompt: "Generate questions now.",
//         });
//
//         const questionsList = result.object.questions;
//
//         // Construct the interview object
//         const interview = {
//             role: role,
//             type: type,
//             level: level,
//             techstack: typeof techstack === 'string' ? techstack.split(",") : techstack,
//             questions: questionsList,
//             userId: userid,
//             finalized: true,
//             coverImage: getRandomInterviewCover(),
//             createdAt: new Date().toISOString(),
//         };
//
//         // Save to Firebase
//         await db.collection("interviews").add(interview);
//
//         return Response.json({
//             success: true,
//             result: `I have generated ${questionsList.length} questions for the ${role} role. Ready to begin?`
//         }, { status: 200 });
//
//     } catch (error: any) {
//         console.error("GENERATION_ERROR:", error);
//
//         // Return the actual error message so we can debug Vapi logs if needed
//         return Response.json({
//             success: false,
//             result: `Error: ${error.message}`
//         }, { status: 200 });
//     }
// }
//
// export async function GET() {
//     return Response.json({ success: true, message: "VAPI Generator Endpoint Active" }, { status: 200 });
// }
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";
import { v4 as uuidv4 } from 'uuid'; // Optional: if you want true UUIDs, or just use crypto below

export const maxDuration = 30;

export async function POST(request: Request) {
    try {
        const body = await request.json();
        // Destructure inputs
        const { type, role, level, techstack, amount, userid } = body;

        // ⚡ FIX: Generate a User ID if one wasn't passed
        // This handles Guest users or Vapi errors gracefully
        const finalUserId = userid || `guest_${new Date().getTime()}`;

        const result = await generateObject({
            model: google("gemini-2.5-flash"), // Keeping your working 2.5 model
            schema: z.object({
                questions: z.array(z.string()),
            }),
            system: `You are a technical interviewer. Generate ${amount || 5} ${level} ${type} interview questions for a ${role} using ${techstack}. Keep questions concise. No markdown.`,
            prompt: "Generate questions now.",
        });

        const questionsList = result.object.questions;

        const interview = {
            role: role,
            type: type,
            level: level,
            techstack: typeof techstack === 'string' ? techstack.split(",") : techstack,
            questions: questionsList,
            userId: finalUserId, // ✅ Uses the fallback if needed
            finalized: true,
            coverImage: getRandomInterviewCover(),
            createdAt: new Date().toISOString(),
        };

        // Save to Firebase
        await db.collection("interviews").add(interview);

        return Response.json({
            success: true,
            result: `I have generated ${questionsList.length} questions for the ${role} role. Ready to begin?`
        }, { status: 200 });

    } catch (error: any) {
        console.error("GENERATION_ERROR:", error);
        return Response.json({
            success: false,
            result: `Error: ${error.message}`
        }, { status: 200 });
    }
}

export async function GET() {
    return Response.json({ success: true, message: "VAPI Generator Endpoint Active" }, { status: 200 });
}