// "use server";
//
// import {generateObject} from "ai";
// import { google } from "@ai-sdk/google";
//
// import { db } from "@/firebase/admin";
// import { feedbackSchema } from "@/constants";
//
// export async function createFeedback(params: CreateFeedbackParams) {
//     const { interviewId, userId, transcript} = params;
//
//     try {
//         const formattedTranscript = transcript
//             .map(
//                 (sentence: { role: string; content: string }) =>
//                     (`- ${sentence.role}: ${sentence.content}\n`
//             ))
//             .join("");
//
//         const { object:{totalScore,categoryScores,strengths,areasForImprovement,finalAssessment} } = await generateObject({
//             model: google("gemini-2.0-flash-001"),
//             schema: feedbackSchema,
//             prompt: `
//         You are an AI interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories. Be thorough and detailed in your analysis. Don't be lenient with the candidate. If there are mistakes or areas for improvement, point them out.
//         Transcript:
//         ${formattedTranscript}
//
//         Please score the candidate from 0 to 100 in the following areas. Do not add categories other than the ones provided:
//         - **Communication Skills**: Clarity, articulation, structured responses.
//         - **Technical Knowledge**: Understanding of key concepts for the role.
//         - **Problem-Solving**: Ability to analyze problems and propose solutions.
//         - **Cultural & Role Fit**: Alignment with company values and job role.
//         - **Confidence & Clarity**: Confidence in responses, engagement, and clarity.
//         `,
//             system:
//                 "You are a professional interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories",
//         });
//         const feedback=await db.collection('feedback').add({
//                 interviewId: interviewId,
//                 userId: userId,
//                 totalScore,
//                 categoryScores,
//                 strengths,
//                 areasForImprovement,
//                 finalAssessment,
//                 createdAt: new Date().toISOString(),
//         })
//         return { success: true, feedbackId: feedback.id };
//
//         // const feedback = {
//         //     interviewId: interviewId,
//         //     userId: userId,
//         //     totalScore: object.totalScore,
//         //     categoryScores: object.categoryScores,
//         //     strengths: object.strengths,
//         //     areasForImprovement: object.areasForImprovement,
//         //     finalAssessment: object.finalAssessment,
//         //     createdAt: new Date().toISOString(),
//         // };
//         //
//         // let feedbackRef;
//         //
//         // if (feedbackId) {
//         //     feedbackRef = db.collection("feedback").doc(feedbackId);
//         // } else {
//         //     feedbackRef = db.collection("feedback").doc();
//         // }
//         //
//         // await feedbackRef.set(feedback);
//
//     } catch (error) {
//         console.error("Error saving feedback:", error);
//         return { success: false };
//     }
// }
//
// export async function getInterviewById(id: string): Promise<Interview | null> {
//     const interview = await db.collection("interviews").doc(id).get();
//
//     return interview.data() as Interview | null;
// }
//
// export async function getFeedbackByInterviewId(
//     params: GetFeedbackByInterviewIdParams
// ): Promise<Feedback | null> {
//     const { interviewId, userId } = params;
//
//     const querySnapshot = await db
//         .collection("feedback")
//         .where("interviewId", "==", interviewId)
//         .where("userId", "==", userId)
//         .limit(1)
//         .get();
//
//     if (querySnapshot.empty) return null;
//
//     const feedbackDoc = querySnapshot.docs[0];
//     return { id: feedbackDoc.id, ...feedbackDoc.data() } as Feedback;
// }
//
// export async function getLatestInterviews(
//     params: GetLatestInterviewsParams
// ): Promise<Interview[] | null> {
//     const { userId, limit = 20 } = params;
//
//     const interviews = await db
//         .collection("interviews")
//         .orderBy("createdAt", "desc")
//         .where("finalized", "==", true)
//         .where("userId", "!=", userId)
//         .limit(limit)
//         .get();
//
//     return interviews.docs.map((doc) => ({
//         id: doc.id,
//         ...doc.data(),
//     })) as Interview[];
// }
//
// export async function getInterviewsByUserId(
//     userId: string
// ): Promise<Interview[] | null> {
//     const interviews = await db
//         .collection("interviews")
//         .where("userId", "==", userId)
//         .orderBy("createdAt", "desc")
//         .get();
//
//     return interviews.docs.map((doc) => ({
//         id: doc.id,
//         ...doc.data(),
//     })) as Interview[];
// }
"use server";

import { generateObject } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { feedbackSchema } from "@/constants";

/* ----------------------------------------------------
    🔥 FIXED + DEBUG VERSION OF createFeedback
-----------------------------------------------------*/
export async function createFeedback(params: CreateFeedbackParams) {
    const { interviewId, userId, transcript } = params;

    console.log("📌 createFeedback CALLED with:", {
        interviewId,
        userId,
        transcriptCount: transcript?.length,
    });

    try {
        if (!transcript || transcript.length === 0) {
            throw new Error("Transcript is empty — no messages collected.");
        }

        const formattedTranscript = transcript
            .map((s: { role: string; content: string }) => `- ${s.role}: ${s.content}`)
            .join("\n");

        console.log("📌 FORMATTED TRANSCRIPT:", formattedTranscript.substring(0, 200));

        const aiResponse = await generateObject({
            model: google("gemini-2.5-flash"),
            schema: feedbackSchema,
            prompt: `
        You are an AI interviewer. Evaluate the following mock interview transcript:

        ${formattedTranscript}

        Provide JSON feedback strictly matching the schema.
      `,
            system:
                "You are a professional interviewer analyzing candidate responses with structured evaluation.",
        });

        console.log("📌 AI RAW RESPONSE:", aiResponse);

        const feedbackRef = await db.collection("feedback").add({
            interviewId,
            userId,
            ...aiResponse.object,
            createdAt: new Date().toISOString(),
        });

        console.log("📌 FEEDBACK SAVED WITH ID:", feedbackRef.id);

        return { success: true, feedbackId: feedbackRef.id };
    } catch (error: any) {
        console.error("🔥 FEEDBACK ERROR:", error);
        console.error("🔥 ERROR MESSAGE:", error.message);
        return { success: false, error: error.message || "unknown error" };
    }
}

/* ----------------------------------------------------
    GET INTERVIEW BY ID
-----------------------------------------------------*/
export async function getInterviewById(id: string): Promise<Interview | null> {
    const interview = await db.collection("interviews").doc(id).get();
    return interview.exists ? ({ id: interview.id, ...interview.data() } as Interview) : null;
}

/* ----------------------------------------------------
    GET FEEDBACK BY INTERVIEW ID & USER
-----------------------------------------------------*/
export async function getFeedbackByInterviewId(
    params: GetFeedbackByInterviewIdParams
): Promise<Feedback | null> {
    const { interviewId, userId } = params;

    const feedback = await db
        .collection("feedback")
        .where("interviewId", "==", interviewId)
        .where("userId", "==", userId)
        .limit(1)
        .get();

    if (feedback.empty) return null;

    const feedbackDoc = feedback.docs[0];
    return { id: feedbackDoc.id, ...feedbackDoc.data() } as Feedback;
}

/* ----------------------------------------------------
    GET LATEST INTERVIEWS
-----------------------------------------------------*/
export async function getLatestInterviews(
    params: GetLatestInterviewsParams
): Promise<Interview[] | null> {
    const { userId, limit = 20 } = params;

    const interviews = await db
        .collection("interviews")
        .where("finalized", "==", true)
        .orderBy("createdAt", "desc")
        .limit(limit)
        .get();

    return interviews.docs
        .map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }))
        .filter((interview: any) => interview.userId !== userId) as Interview[];
}

/* ----------------------------------------------------
    GET INTERVIEWS FOR SPECIFIC USER
-----------------------------------------------------*/
export async function getInterviewsByUserId(
    userId: string
): Promise<Interview[] | null> {
    const interviews = await db
        .collection("interviews")
        .where("userId", "==", userId)
        .orderBy("createdAt", "desc")
        .get();

    return interviews.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    })) as Interview[];
}
