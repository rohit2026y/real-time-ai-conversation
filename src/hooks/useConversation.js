import { useState, useRef, useCallback, useEffect } from 'react';
import OpenAI from 'openai';

export const useConversation = (apiKey) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [messages, setMessages] = useState([]);
    const [currentImage, setCurrentImage] = useState("https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=60"); // Fixed Dog Image
    const [error, setError] = useState(null);

    const audioRef = useRef(new Audio());
    const openaiRef = useRef(null);

    useEffect(() => {
        if (apiKey) {
            try {
                openaiRef.current = new OpenAI({
                    apiKey: apiKey,
                    dangerouslyAllowBrowser: true // Client-side specific
                });
            } catch (e) {
                setError("Invalid API Configuration: " + e.message);
            }
        }
    }, [apiKey]);

    const systemPrompt = `You are a friendly AI companion for a child. 
    You are looking at an image with the child. 
    Always keep your responses short, simple, and engaging (1-2 sentences).
    Ask questions about the image to the child.
    
    You have a tool 'update_image' which you can use if the child asks to see something else.
    Call this tool when the child explicitly asks to change the picture or see a different animal/object.`;

    const handleTools = async (toolCalls) => {
        for (const toolCall of toolCalls) {
            if (toolCall.function.name === 'update_image') {
                try {
                    const args = JSON.parse(toolCall.function.arguments);
                    const query = args.query;
                    // Unsplash Source is deprecated. Use a proxied search or consistent random endpoint if possible.
                    // For demo reliability without an API key, we'll use a specific set or keywords with random sig.
                    // Using a random image with the keyword query.
                    const newImageUrl = `https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=60&search=${encodeURIComponent(query)}&random=${Date.now()}`;
                    // Note: The above URL is just the dog again for fallback; 
                    // real dynamic search requires an Unsplash API Key or a working public proxy.
                    // Let's try to use "source.unsplash.com" replacement "images.unsplash.com" doesn't search without ID.
                    // We will simulate it by mapping common keywords to known IDs or using a different placeholder service if needed.
                    // BETTER APPROACH: Use LoremFlickr or similar for keywords if Unsplash Source is dead.
                    // But for this demo, let's use a reliable placeholder service that supports keywords:
                    const fallbackUrl = `https://loremflickr.com/800/600/${encodeURIComponent(query)}`;

                    setCurrentImage(fallbackUrl);
                    return {
                        tool_call_id: toolCall.id,
                        role: "tool",
                        name: "update_image",
                        content: JSON.stringify({ success: true, url: fallbackUrl })
                    };
                } catch (e) {
                    console.error("Tool execution failed", e);
                    return {
                        tool_call_id: toolCall.id,
                        role: "tool",
                        name: "update_image",
                        content: JSON.stringify({ success: false, error: e.message })
                    };
                }
            }
        }
        return null;
    };

    const processAudio = useCallback(async (audioBlob) => {
        if (!openaiRef.current) {
            setError("OpenAI client not initialized.");
            return;
        }
        setIsProcessing(true);
        setError(null);

        try {
            console.log("Starting processing...");
            // 1. STT: Whisper
            const file = new File([audioBlob], "input.webm", { type: "audio/webm" });
            const transcription = await openaiRef.current.audio.transcriptions.create({
                file: file,
                model: "whisper-1",
            });
            const userText = transcription.text;
            console.log("User said:", userText);

            if (!userText || userText.trim() === "") {
                console.log("Empty transcription, skipping.");
                setIsProcessing(false);
                return;
            }

            // Update messages
            const newMessages = [...messages, { role: "user", content: userText }];
            setMessages(newMessages);

            // 2. LLM: GPT-4o
            const tools = [
                {
                    type: "function",
                    function: {
                        name: "update_image",
                        description: "Update the displayed image based on a search query",
                        parameters: {
                            type: "object",
                            properties: {
                                query: {
                                    type: "string",
                                    description: "The search query for the new image (e.g., 'cat', 'red car')"
                                }
                            },
                            required: ["query"]
                        }
                    }
                }
            ];

            let completion = await openaiRef.current.chat.completions.create({
                model: "gpt-4o",
                messages: [
                    { role: "system", content: systemPrompt },
                    ...newMessages
                ],
                tools: tools,
                tool_choice: "auto",
            });

            let responseMessage = completion.choices[0].message;

            // Handle Tool Calls
            if (responseMessage.tool_calls) {
                const toolResponse = await handleTools(responseMessage.tool_calls);
                if (toolResponse) {
                    newMessages.push(responseMessage);
                    newMessages.push(toolResponse);

                    // Get final response after tool execution
                    completion = await openaiRef.current.chat.completions.create({
                        model: "gpt-4o",
                        messages: [
                            { role: "system", content: systemPrompt },
                            ...newMessages
                        ],
                    });
                    responseMessage = completion.choices[0].message;
                }
            }

            const aiText = responseMessage.content;
            console.log("AI said:", aiText);
            setMessages(prev => [...prev, responseMessage]);

            // 3. TTS: OpenAI Audio
            const speech = await openaiRef.current.audio.speech.create({
                model: "tts-1",
                voice: "nova", // Friendly voice
                input: aiText,
            });

            const audioBuffer = await speech.arrayBuffer();
            const blob = new Blob([audioBuffer], { type: 'audio/mpeg' });
            const url = URL.createObjectURL(blob);

            audioRef.current.src = url;
            audioRef.current.onplay = () => setIsPlaying(true);
            audioRef.current.onended = () => setIsPlaying(false);
            audioRef.current.play();

        } catch (error) {
            console.error("Error in conversation loop:", error);
            setError(error.message || "An error occurred during processing.");
        } finally {
            setIsProcessing(false);
        }
    }, [apiKey, messages, systemPrompt]);

    const speak = useCallback(async (text) => {
        if (!openaiRef.current) return;
        setIsPlaying(true); // Optimistic update
        try {
            const speech = await openaiRef.current.audio.speech.create({
                model: "tts-1",
                voice: "nova",
                input: text,
            });
            const audioBuffer = await speech.arrayBuffer();
            const blob = new Blob([audioBuffer], { type: 'audio/mpeg' });
            const url = URL.createObjectURL(blob);
            audioRef.current.src = url;
            audioRef.current.onplay = () => setIsPlaying(true);
            audioRef.current.onended = () => setIsPlaying(false);
            audioRef.current.play();
        } catch (e) {
            console.error(e);
            setIsPlaying(false);
        }
    }, [apiKey]);

    return {
        isProcessing,
        isPlaying,
        currentImage,
        processAudio,
        messages,
        speak,
        error
    };
};
