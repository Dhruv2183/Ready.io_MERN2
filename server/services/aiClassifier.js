import OpenAI from 'openai';

// Initialize OpenAI client
const openai = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here'
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

/**
 * Classify incident severity using AI or fallback to keyword-based classification
 * @param {string} description - Incident description
 * @param {string} type - Incident type
 * @returns {Promise<string>} - 'low', 'medium', or 'high'
 */
export async function classifyIncidentSeverity(description, type) {
    // Try AI classification if OpenAI is configured
    if (openai) {
        try {
            const response = await openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: `You are an emergency dispatch assistant. Classify the severity of incidents as 'low', 'medium', or 'high' based on the description.
            
Guidelines:
- HIGH: Life-threatening, active danger, major property damage, multiple casualties
- MEDIUM: Injury requiring medical attention, property damage, potential escalation
- LOW: Minor incidents, non-urgent assistance, informational reports

Respond with only one word: low, medium, or high`
                    },
                    {
                        role: 'user',
                        content: `Incident Type: ${type}\nDescription: ${description}`
                    }
                ],
                max_tokens: 10,
                temperature: 0.1
            });

            const severity = response.choices[0].message.content.toLowerCase().trim();
            if (['low', 'medium', 'high'].includes(severity)) {
                return severity;
            }
        } catch (error) {
            console.error('AI classification failed, using fallback:', error.message);
        }
    }

    // Fallback: Keyword-based classification
    return classifyByKeywords(description, type);
}

/**
 * Fallback keyword-based severity classification
 */
function classifyByKeywords(description, type) {
    const desc = description.toLowerCase();

    // High severity keywords
    const highKeywords = [
        'explosion', 'shooting', 'gunshot', 'stabbing', 'unconscious',
        'not breathing', 'heart attack', 'stroke', 'trapped', 'collapse',
        'multiple victims', 'mass casualty', 'serious', 'critical', 'dying',
        'hostage', 'armed', 'major', 'severe', 'heavy bleeding'
    ];

    // Low severity keywords
    const lowKeywords = [
        'minor', 'small', 'non-urgent', 'assistance', 'noise complaint',
        'parking', 'suspicious', 'welfare check', 'information', 'request',
        'cat stuck', 'locked out', 'smell of gas'
    ];

    // Check high keywords
    if (highKeywords.some(kw => desc.includes(kw))) {
        return 'high';
    }

    // Check low keywords
    if (lowKeywords.some(kw => desc.includes(kw))) {
        return 'low';
    }

    // Type-based defaults
    const typeDefaults = {
        'fire': 'high',
        'medical': 'medium',
        'crime': 'medium',
        'accident': 'medium',
        'other': 'low'
    };

    return typeDefaults[type] || 'medium';
}

export default { classifyIncidentSeverity };
