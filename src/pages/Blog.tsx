import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, ArrowRight, User, Calendar, Tag } from "lucide-react";
import { Link } from "react-router-dom";

const blogPosts = [
  {
    id: "1",
    title: "10 Hidden Gems in Rajasthan You Must Visit",
    excerpt: "Beyond the famous forts and palaces, discover lesser-known destinations that showcase the real magic of Rajasthan...",
    image: "🏰",
    category: "Destinations",
    author: "Priya Sharma",
    date: "Dec 20, 2024",
    readTime: "8 min read",
    featured: true,
  },
  {
    id: "2",
    title: "The Ultimate Guide to Train Travel in India",
    excerpt: "Everything you need to know about navigating India's vast railway network, from booking tips to travel hacks...",
    image: "🚂",
    category: "Travel Tips",
    author: "Rajesh Kumar",
    date: "Dec 18, 2024",
    readTime: "12 min read",
    featured: true,
  },
  {
    id: "3",
    title: "Budget Travel: Mumbai to Goa Under ₹2000",
    excerpt: "A complete breakdown of the most affordable ways to travel from Mumbai to Goa, including insider tips...",
    image: "🏖️",
    category: "Budget Travel",
    author: "Amit Patel",
    date: "Dec 15, 2024",
    readTime: "6 min read",
    featured: false,
  },
  {
    id: "4",
    title: "Monsoon Travel: Best Places to Visit in Kerala",
    excerpt: "Experience the lush green landscapes and rejuvenating Ayurvedic retreats during Kerala's magical monsoon season...",
    image: "🌴",
    category: "Seasonal",
    author: "Sneha Reddy",
    date: "Dec 12, 2024",
    readTime: "7 min read",
    featured: false,
  },
  {
    id: "5",
    title: "First-Time Flyer? Everything You Need to Know",
    excerpt: "A comprehensive guide for first-time flyers in India, covering check-in, security, and in-flight essentials...",
    image: "✈️",
    category: "Travel Tips",
    author: "Priya Sharma",
    date: "Dec 10, 2024",
    readTime: "10 min read",
    featured: false,
  },
  {
    id: "6",
    title: "Weekend Getaways from Bangalore: Top 10 Picks",
    excerpt: "Escape the city bustle with these amazing weekend destinations within 6 hours of Bangalore...",
    image: "⛰️",
    category: "Destinations",
    author: "Amit Patel",
    date: "Dec 8, 2024",
    readTime: "9 min read",
    featured: false,
  },
];

const categories = ["All", "Destinations", "Travel Tips", "Budget Travel", "Seasonal"];

const Blog = () => {
  const featuredPosts = blogPosts.filter((post) => post.featured);
  const regularPosts = blogPosts.filter((post) => !post.featured);

  return (
    <>
      <Helmet>
        <title>Travel Blog - RouteMate | Tips & Destination Guides</title>
        <meta
          name="description"
          content="Discover travel tips, destination guides, and insider advice for traveling across India. Expert insights from the RouteMate team."
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-24">
          {/* Hero */}
          <section className="py-16 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent" />
            <div className="container mx-auto px-4 relative z-10">
              <div className="max-w-3xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
                  <BookOpen className="w-4 h-4" />
                  <span className="text-sm font-medium">Travel Blog</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                  Travel Tips & Destination Guides
                </h1>
                <p className="text-lg text-muted-foreground">
                  Expert insights, insider tips, and inspiring stories to help you plan your perfect journey
                </p>
              </div>
            </div>
          </section>

          {/* Categories */}
          <section className="py-6 border-b border-border">
            <div className="container mx-auto px-4">
              <div className="flex flex-wrap justify-center gap-3">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={category === "All" ? "default" : "outline"}
                    size="sm"
                    className="rounded-full"
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>
          </section>

          {/* Featured Posts */}
          <section className="py-16">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl font-bold text-foreground mb-8">Featured Articles</h2>
              <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                {featuredPosts.map((post) => (
                  <article
                    key={post.id}
                    className="group bg-card/80 backdrop-blur-sm rounded-2xl border border-border/50 overflow-hidden hover:border-primary/30 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-6xl">
                      {post.image}
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge variant="secondary" className="text-xs">
                          {post.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {post.readTime}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="w-4 h-4" />
                          <span>{post.author}</span>
                          <span>•</span>
                          <span>{post.date}</span>
                        </div>
                        <Button variant="ghost" size="sm" className="gap-1 group-hover:text-primary">
                          Read
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* All Posts */}
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl font-bold text-foreground mb-8">Latest Articles</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {regularPosts.map((post) => (
                  <article
                    key={post.id}
                    className="group bg-card rounded-2xl border border-border/50 overflow-hidden hover:border-primary/30 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="aspect-[4/3] bg-gradient-to-br from-primary/10 to-transparent flex items-center justify-center text-5xl">
                      {post.image}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {post.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{post.readTime}</span>
                      </div>
                      <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        <span>{post.date}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Load More */}
              <div className="text-center mt-12">
                <Button variant="outline" size="lg">
                  Load More Articles
                </Button>
              </div>
            </div>
          </section>

          {/* Newsletter */}
          <section className="py-20">
            <div className="container mx-auto px-4">
              <div className="max-w-2xl mx-auto text-center bg-gradient-to-br from-primary/10 via-primary/5 to-transparent rounded-3xl p-12 border border-primary/20">
                <Tag className="w-12 h-12 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground mb-4">
                  Subscribe to Our Newsletter
                </h2>
                <p className="text-muted-foreground mb-6">
                  Get weekly travel tips, destination guides, and exclusive deals delivered to your inbox
                </p>
                <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-4 py-3 rounded-full border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <Button variant="hero" className="rounded-full px-6">
                    Subscribe
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Blog;
