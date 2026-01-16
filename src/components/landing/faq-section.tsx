import React from "react"
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion"

export default function FAQSection() {
  const faqs = [
    {
      question: "How secure is my financial data?",
      answer: "We use bank-level encryption and security practices to protect your data. All data is encrypted in transit and at rest, and we never store your banking credentials on our servers."
    },
    {
      question: "Can I connect multiple bank accounts?",
      answer: "Yes! You can connect unlimited bank accounts, credit cards, and investment accounts. Our Pro plan supports unlimited connections with real-time sync."
    },
    {
      question: "Is there a mobile app?",
      answer: "Yes, TinTin is available on iOS and Android. All features are available on mobile, and your data syncs seamlessly across all devices."
    },
    {
      question: "What makes TinTin different from other financial apps?",
      answer: "TinTin combines powerful budgeting tools with AI-powered insights and beautiful visualizations. We focus on helping you understand your spending patterns and achieve your financial goals."
    },
    {
      question: "Can I cancel my subscription anytime?",
      answer: "Absolutely! You can cancel your subscription at any time. There are no cancellation fees, and you'll continue to have access to Pro features until your billing period ends."
    },
    {
      question: "Do you offer customer support?",
      answer: "Yes! Free users get community support, while Pro users get priority email support. Enterprise customers get dedicated support with guaranteed response times."
    }
  ]

  return (
    <section className="container mx-auto px-4 py-20 md:py-24">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Everything you need to know about TinTin</p>
      </div>

      <div className="max-w-3xl mx-auto">
        <Accordion type="single" collapsible>
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent>
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
