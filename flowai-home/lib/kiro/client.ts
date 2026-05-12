import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { KiroRecommendationRequest, KiroRecommendationResponse } from '../types';

/**
 * AWS Kiro service client for AI-powered recommendations
 */

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

const KIRO_TIMEOUT_MS = 1500; // 1.5 seconds timeout

/**
 * Request recommendations from AWS Kiro with timeout
 */
export async function getRecommendations(
  request: KiroRecommendationRequest
): Promise<KiroRecommendationResponse> {
  try {
    // Create timeout promise
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Kiro request timeout')), KIRO_TIMEOUT_MS);
    });

    // Create Kiro request promise
    const kiroPromise = invokeKiro(request);

    // Race between timeout and actual request
    const response = await Promise.race([kiroPromise, timeoutPromise]);

    return response;
  } catch (error) {
    console.error('Kiro request failed:', error);
    throw new KiroError(
      'Failed to get recommendations from Kiro',
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * Internal function to invoke Kiro model
 */
async function invokeKiro(
  request: KiroRecommendationRequest
): Promise<KiroRecommendationResponse> {
  const prompt = formatKiroPrompt(request);

  const command = new InvokeModelCommand({
    modelId: process.env.AWS_KIRO_MODEL_ID || 'anthropic.claude-v2',
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify({
      prompt,
      max_tokens_to_sample: 2000,
      temperature: 0.7,
      top_p: 0.9,
    }),
  });

  const response = await client.send(command);
  const responseBody = JSON.parse(new TextDecoder().decode(response.body));

  return parseKiroResponse(responseBody.completion);
}

/**
 * Format request into Kiro prompt
 */
function formatKiroPrompt(request: KiroRecommendationRequest): string {
  const { userId, userProfile, context, moods } = request;

  let prompt = `You are a content recommendation AI for Flow streaming platform.

User ID: ${userId}
Time of Day: ${context.timeOfDay}
Day of Week: ${context.dayOfWeek}
Favorite Genres: ${userProfile.favoriteGenres.join(', ')}

Watch History:
${userProfile.watchHistory.map(h => `- ${h.contentId} (${h.contentType}): ${h.completionRate}% completed`).join('\n')}
`;

  if (moods && moods.length > 0) {
    prompt += `\nCurrent Mood Selection: ${moods.join(', ')}
Please prioritize content matching these moods.`;
  }

  prompt += `\n\nProvide personalized recommendations in the following JSON format:
{
  "recommendations": {
    "liveContent": {
      "highlight": { "contentId": "...", "channelName": "...", "currentProgram": "...", "relevanceScore": 0.95, "viewerCount": 45000 },
      "channels": [...]
    },
    "onDemand": [
      { "contentId": "...", "title": "...", "contentType": "...", "relevanceScore": 0.92, "matchPercentage": 98 }
    ]
  },
  "explanations": {
    "content_id": "Explanation in Spanish for why this content is recommended"
  }
}`;

  return prompt;
}

/**
 * Parse Kiro response from JSON string
 */
function parseKiroResponse(completion: string): KiroRecommendationResponse {
  try {
    // Extract JSON from completion (Kiro may wrap it in text)
    const jsonMatch = completion.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in Kiro response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return parsed as KiroRecommendationResponse;
  } catch (error) {
    console.error('Failed to parse Kiro response:', error);
    throw new Error('Invalid Kiro response format');
  }
}

/**
 * Kiro-specific error class
 */
export class KiroError extends Error {
  constructor(message: string, public originalError?: Error) {
    super(message);
    this.name = 'KiroError';
  }
}
