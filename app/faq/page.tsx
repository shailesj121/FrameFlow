// app/components/FAQSection.tsx
import React from 'react';

// Define the shape of your FAQ data
interface FAQItem {
    question: string;
    answer: string;
}

const faqs: FAQItem[] = [
    {
        question: "Is this video to image sequence converter free?",
        answer: "Yes, our tool is 100% free with no hidden costs, no watermarks, and no registration required."
    },
    {
        question: "Which video formats are supported?",
        answer: "We support all major formats including MP4, MOV, WebM, and AVI."
    },
    {
        question: "Are my videos uploaded to a server?",
        answer: "No. Your privacy is our priority. All processing happens locally in your browser. Your video never leaves your device."
    }
];

// Explicitly define the component type as React.FC (Functional Component)
const FAQSection: React.FC = () => {
    return (
        <section className="mt-20 max-w-4xl mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8">Frequently Asked Questions</h2>
            <div className="space-y-6">
                {faqs.map((faq, index) => (
                    <div key={index} className="border-b pb-4">
                        <h3 className="text-xl font-semibold mb-2">{faq.question}</h3>
                        <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default FAQSection;