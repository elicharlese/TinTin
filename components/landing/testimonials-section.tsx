import React from "react"

export default function TestimonialsSection() {
  return (
    <section className="bg-muted/30 py-20 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Loved by thousands of users</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join a growing community of users who have transformed their financial lives
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <TestimonialCard
            quote="TinTin completely changed how I manage my money. I&rsquo;ve saved over $5,000 in just 6 months!"
            author="Sarah J."
            role="Marketing Manager"
          />

          <TestimonialCard
            quote="The visualizations make it so easy to understand where my money is going. Best financial app I&rsquo;ve ever used."
            author="Michael T."
            role="Software Engineer"
          />

          <TestimonialCard
            quote="I finally paid off my student loans thanks to the budgeting tools. I can&rsquo;t recommend TinTin enough!"
            author="Jessica K."
            role="Teacher"
          />
        </div>
      </div>
    </section>
  )
}

function TestimonialCard({
  quote,
  author,
  role,
}: {
  quote: string
  author: string
  role: string
}) {
  return (
    <div className="bg-card border rounded-xl p-5 shadow-sm">
      <div className="text-primary mb-3">
        {Array(5)
          .fill(0)
          .map((_, i) => (
            <span key={i} className="text-lg">
              ★
            </span>
          ))}
      </div>
      <p className="italic mb-4">&ldquo;{quote}&rdquo;</p>
      <div>
        <p className="font-semibold">{author}</p>
        <p className="text-sm text-muted-foreground">{role}</p>
      </div>
    </div>
  )
}
