import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet";
import { MapPin, Users, Target, Award, Sparkles } from "lucide-react";

const team = [
  { name: "Sidhhant Chatur ", role: "Founder & CEO", avatar: "SC" },
  { name: "Sahil Murar", role: "CTO", avatar: "SM" },
  { name: "Sahil Ingole", role: "Head of AI", avatar: "SI" },
  { name: "Prathamesh Budkale", role: "Product Lead", avatar: "PB" },
];

const stats = [
  { value: "500+", label: "Cities Connected" },
  { value: "10K+", label: "Happy Travelers" },
  { value: "50K+", label: "Routes Planned" },
  { value: "99%", label: "Satisfaction Rate" },
];

const About = () => {
  return (
    <>
      <Helmet>
        <title>About Us - RouteMate | AI-Powered Travel Planning</title>
        <meta
          name="description"
          content="Learn about RouteMate's mission to revolutionize travel planning in India with AI-powered multimodal route optimization."
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-24">
          {/* Hero Section */}
          <section className="py-20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent" />
            <div className="container mx-auto px-4 relative z-10">
              <div className="max-w-4xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-medium">Our Story</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
                  Making Travel in India
                  <span className="block text-primary">Seamless & Smart</span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  RouteMate was born from a simple idea: traveling across India shouldn't be complicated. 
                  We combine AI technology with deep local knowledge to create the perfect journey for every traveler.
                </p>
              </div>
            </div>
          </section>

          {/* Mission & Vision */}
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-8 border border-border/50 hover:border-primary/30 transition-all duration-300">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                    <Target className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-4">Our Mission</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    To democratize travel planning by making multimodal transportation accessible, 
                    affordable, and effortless for every Indian traveler, from bustling metros to remote villages.
                  </p>
                </div>
                <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-8 border border-border/50 hover:border-primary/30 transition-all duration-300">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                    <Award className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-4">Our Vision</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    To become India's most trusted travel companion, where every journey—whether 
                    a daily commute or a cross-country adventure—is optimized for time, cost, and comfort.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Stats */}
          <section className="py-16">
            <div className="container mx-auto px-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
                {stats.map((stat) => (
                  <div key={stat.label} className="text-center group hover:scale-105 transition-transform duration-300">
                    <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                    <div className="text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Team */}
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-foreground mb-4">Meet Our Team</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Passionate travelers and technologists working to transform how India moves
                </p>
              </div>
              <div className="grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {team.map((member) => (
                  <div
                    key={member.name}
                    className="bg-card rounded-2xl p-6 border border-border/50 text-center hover:border-primary/30 hover:shadow-lg transition-all duration-300 group"
                  >
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mx-auto mb-4 text-primary-foreground text-xl font-bold group-hover:scale-110 transition-transform duration-300">
                      {member.avatar}
                    </div>
                    <h3 className="font-semibold text-foreground">{member.name}</h3>
                    <p className="text-sm text-muted-foreground">{member.role}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Contact CTA */}
          <section className="py-20">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto text-center bg-gradient-to-br from-primary/10 via-primary/5 to-transparent rounded-3xl p-12 border border-primary/20">
                <MapPin className="w-12 h-12 text-primary mx-auto mb-6" />
                <h2 className="text-3xl font-bold text-foreground mb-4">
                  Ready to Transform Your Travel?
                </h2>
                <p className="text-muted-foreground mb-8">
                  Join thousands of travelers who've discovered smarter ways to move across India
                </p>
                <a
                  href="/"
                  className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                >
                  Start Planning Now
                </a>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default About;
