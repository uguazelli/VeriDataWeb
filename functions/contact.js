export async function onRequestPost(context) {
    try {
        const { request, env } = context;
        
        // Parse incoming content type
        const contentType = request.headers.get("content-type") || "";
        let body = {};
        
        if (contentType.includes("application/json")) {
            body = await request.json();
        } else if (contentType.includes("application/x-www-form-urlencoded")) {
            const formData = await request.formData();
            for (const [key, value] of formData.entries()) {
                body[key] = value;
            }
        } else {
            return new Response(JSON.stringify({ error: "Unsupported Content-Type" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        const { name, email, company, message, lang, topic } = body;
        const topics = new Map([
            ["ai", "AI Implementation for Business"],
            ["integration", "Integration & Automation"],
            ["partnership", "Consulting partnership"]
        ]);
        const topicLabel = topics.get(topic);
        const subjectName = typeof name === "string" ? name.replace(/[\r\n]+/g, " ").trim() : "";
        const language = ["en", "pt", "es"].includes(lang) ? lang.toUpperCase() : "EN";

        // Basic validation
        if (!name || !email || !message) {
            return new Response(JSON.stringify({ error: "Name, email, and message are required fields." }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        // Configure environment values
        const resendApiKey = env.RESEND_API_KEY;
        const toEmail = env.CONTACT_TO_EMAIL || "hello@veridatapro.com";
        const fromEmail = env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";

        if (!resendApiKey) {
            console.error("Missing RESEND_API_KEY environment variable.");
            return new Response(JSON.stringify({ error: "Server configuration error. Please configure RESEND_API_KEY." }), {
                status: 500,
                headers: { "Content-Type": "application/json" }
            });
        }

        // Build Resend email request body
        const emailPayload = {
            from: `Veridata Pro Form <${fromEmail}>`,
            to: [toEmail],
            reply_to: email,
            subject: `New Contact Submission [${language}]${topicLabel ? ' - ' + topicLabel : ''} - ${subjectName}`,
            text: [
                `Name: ${name}`,
                `Email: ${email}`,
                `Company: ${company || "Not provided"}`,
                `Topic: ${topicLabel || "Not specified"}`,
                `Language: ${language}`,
                "",
                message
            ].join("\n")
        };

        // Fire request to Resend API
        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${resendApiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(emailPayload)
        });

        if (!res.ok) {
            const errText = await res.text();
            console.error("Resend API error:", errText);
            return new Response(JSON.stringify({ error: "Failed to send email via provider." }), {
                status: 502,
                headers: { "Content-Type": "application/json" }
            });
        }

        return new Response(JSON.stringify({ success: true, message: "Message sent successfully!" }), {
            status: 200,
            headers: { 
                "Content-Type": "application/json"
            }
        });

    } catch (err) {
        console.error("Internal processing error:", err);
        return new Response(JSON.stringify({ error: "Internal server error." }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
