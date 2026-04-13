const PptxGenJS = require("pptxgenjs");

// Create presentation object
const prs = new PptxGenJS();
prs.defineLayout({ name: "LAYOUT1", width: 10, height: 7.5 });
prs.layout = "LAYOUT1";

// Define modern color scheme
const colors = {
  primary: "1A1A2E",
  secondary: "0F3460",
  accent: "E94560",
  accentLight: "FF6B7A",
  success: "00D98E",
  warning: "FFD60A",
  info: "00B4D8",
  light: "F7F7F7",
  dark: "2C2C54",
  white: "FFFFFF"
};

// Helper function to add modern background with coral particle effect
function addModernBackground(slide) {
  // Main background - white/light
  slide.background = { color: "F8F8F8" };
  
  // Coral gradient overlay on right side
  slide.addShape(prs.ShapeType.rect, {
    x: 5, y: -1, w: 5.5, h: 8.5,
    fill: { color: "FF6B5B", transparency: 85 }
  });
  
  // Multiple layered accent shapes for particle effect
  for (let i = 0; i < 15; i++) {
    const randomX = 5 + Math.random() * 4.5;
    const randomY = -1 + Math.random() * 8.5;
    const randomSize = 0.8 + Math.random() * 0.6;
    
    slide.addShape(prs.ShapeType.ellipse, {
      x: randomX, y: randomY, w: randomSize, h: randomSize,
      fill: { color: "FF6B5B", transparency: 70 + Math.random() * 15 }
    });
  }
  
  // Flow curves for dynamic effect
  slide.addShape(prs.ShapeType.ellipse, {
    x: 6.5, y: 0.5, w: 2.5, h: 2,
    fill: { color: "FF8B7A", transparency: 20 }
  });
  
  slide.addShape(prs.ShapeType.ellipse, {
    x: 7, y: 3, w: 2, h: 2.5,
    fill: { color: "FF6B5B", transparency: 25 }
  });
}

// Helper function to add slides
function addTitleSlide(title, subtitle, emoji = "🚀") {
  const slide = prs.addSlide();
  addModernBackground(slide);
  
  slide.addText(emoji, {
    x: 0.5, y: 1.2, w: 1, h: 1,
    fontSize: 88, align: "center"
  });
  
  slide.addText(title, {
    x: 0.5, y: 2.5, w: 4.5, h: 1.2,
    fontSize: 48, bold: true, color: colors.dark, align: "left",
    fontFace: "Arial"
  });
  
  slide.addText(subtitle, {
    x: 0.5, y: 3.8, w: 4.5, h: 0.8,
    fontSize: 18, color: colors.accent, align: "left", italic: true
  });
  
  // Bottom accent bar
  slide.addShape(prs.ShapeType.rect, {
    x: 0.5, y: 6.8, w: 2, h: 0.12,
    fill: { color: colors.accent }
  });
}

function addModernContentSlide(title, emoji, items) {
  const slide = prs.addSlide();
  addModernBackground(slide);
  
  // Top design element
  slide.addShape(prs.ShapeType.rect, {
    x: 0, y: 0, w: 10, h: 0.08,
    fill: { color: colors.accent }
  });
  
  // Header with semi-transparent background
  slide.addShape(prs.ShapeType.rect, {
    x: 0, y: 0.08, w: 5, h: 1.2,
    fill: { color: colors.secondary, transparency: 10 }
  });
  
  slide.addText(`${emoji} ${title}`, {
    x: 0.8, y: 0.3, w: 3.8, h: 0.7,
    fontSize: 32, bold: true, color: colors.dark,
    fontFace: "Arial"
  });
  
  // Content area with better spacing
  let yPos = 1.6;
  items.forEach((item, index) => {
    // Colored bullet point
    slide.addShape(prs.ShapeType.ellipse, {
      x: 0.7, y: yPos + 0.15, w: 0.15, h: 0.15,
      fill: { color: colors.accent }
    });
    
    slide.addText(item, {
      x: 1.1, y: yPos, w: 8.1, h: 0.5,
      fontSize: 15, color: colors.dark,
      fontFace: "Arial"
    });
    yPos += 0.7;
  });
}

function addFeatureSlide(title, emoji, features) {
  const slide = prs.addSlide();
  addModernBackground(slide);
  
  // Top accent
  slide.addShape(prs.ShapeType.rect, {
    x: 0, y: 0, w: 10, h: 0.08,
    fill: { color: colors.accent }
  });
  
  // Title
  slide.addText(`${emoji} ${title}`, {
    x: 0.8, y: 0.25, w: 4, h: 0.6,
    fontSize: 36, bold: true, color: colors.dark,
    fontFace: "Arial"
  });
  
  // Features in 2 column layout
  const colWidth = 4.2;
  const colGap = 0.6;
  
  features.forEach((feature, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const xPos = 0.7 + col * (colWidth + colGap);
    const yPos = 1.3 + row * 1.8;
    
    // Card background
    slide.addShape(prs.ShapeType.rect, {
      x: xPos, y: yPos, w: colWidth, h: 1.5,
      fill: { color: "FFFFFF", transparency: 5 },
      line: { color: colors.accent, width: 2 }
    });
    
    // Icon/emoji
    slide.addText(feature.icon, {
      x: xPos + 0.2, y: yPos + 0.1, w: 0.8, h: 0.5,
      fontSize: 32
    });
    
    // Feature text
    slide.addText(feature.text, {
      x: xPos + 0.2, y: yPos + 0.7, w: colWidth - 0.4, h: 0.7,
      fontSize: 13, bold: true, color: colors.primary,
      fontFace: "Arial"
    });
  });
}

// Slide 1: Title Slide
addTitleSlide("BeingInfinite", "Modern Full-Stack Food Ordering Platform", "🍕");

// Slide 2: Project Overview
addModernContentSlide("📋 Project Overview", "📋", [
  "🎯 A modern, scalable food ordering system with real-time capabilities",
  "👥 Dual role access with separate interfaces for Admin & Customer",
  "📊 Comprehensive order management and business analytics dashboard",
  "🏗️ Built on cutting-edge technologies with enterprise-grade architecture",
  "✅ Comprehensive testing & logging for production-ready code"
]);

// Slide 3: Key Features
const featuresList = [
  { icon: "👤", text: "JWT Authentication" },
  { icon: "🍔", text: "Menu Management" },
  { icon: "🛒", text: "Smart Cart System" },
  { icon: "📦", text: "Order Tracking" },
  { icon: "📊", text: "Admin Analytics" },
  { icon: "🔐", text: "Role-Based Access" }
];
addFeatureSlide("✨ Key Features", "✨", featuresList);

// Slide 4: Tech Stack
addModernContentSlide("🛠️ Tech Stack", "🛠️", [
  "📱 Backend: Spring Boot 3.4.2 with Java 17 - High-performance REST APIs",
  "🗄️ Database: H2 In-Memory + JPA/Hibernate - Fast & reliable data layer",
  "🔐 Security: JWT Token-based Authentication with Role-based Guards",
  "🎨 Frontend: Angular 19 with Standalone Components - Modern UI framework",
  "📚 Documentation: Swagger/OpenAPI - Interactive API explorer"
]);

// Slide 5: Backend Architecture
const backendFeatures = [
  { icon: "⚙️", text: "REST Controllers" },
  { icon: "💼", text: "Business Services" },
  { icon: "🗃️", text: "Data Models" },
  { icon: "🔒", text: "JWT Security" },
  { icon: "⚠️", text: "Exception Handler" },
  { icon: "📝", text: "SLF4J Logging" }
];
addFeatureSlide("⚙️ Backend Architecture", "⚙️", backendFeatures);

// Slide 6: Frontend Architecture
const frontendFeatures = [
  { icon: "🎯", text: "Standalone Components" },
  { icon: "🛣️", text: "Lazy-Loaded Routes" },
  { icon: "👨‍💼", text: "Admin Module" },
  { icon: "👤", text: "User Module" },
  { icon: "🛡️", text: "Auth Guards" },
  { icon: "🔌", text: "HTTP Interceptor" }
];
addFeatureSlide("🎨 Frontend Architecture", "🎨", frontendFeatures);

// Slide 7: GitHub Copilot - How We Used It
addModernContentSlide("🤖 GitHub Copilot in Development", "🤖", [
  "💡 Code Completion: AI-powered suggestions for faster coding & reduced errors",
  "🔧 Backend Development: Auto-generated Spring Boot controllers, services, and repositories",
  "🎨 Frontend Development: Angular component scaffolding and TypeScript implementations",
  "📝 Documentation: Automated generation of API documentation & code comments",
  "🧪 Test Generation: JUnit 5 & Jasmine test case generation for coverage"
]);

// Slide 8: Copilot Agents - Intelligent Automation
const agentFeatures = [
  { icon: "🎯", text: "Task Agents" },
  { icon: "🔍", text: "Code Analysis" },
  { icon: "🐛", text: "Bug Detection" },
  { icon: "♻️", text: "Code Refactoring" },
  { icon: "📚", text: "Doc Generator" },
  { icon: "🚀", text: "Auto Deploy" }
];
addFeatureSlide("⚡ Copilot Agents & Automation", "⚡", agentFeatures);

// Slide 9: Quality Assurance
addModernContentSlide("✅ Quality Assurance & Testing", "✅", [
  "🧪 Backend: JUnit 5 + Mockito + MockMvc for comprehensive controller/service testing",
  "🎯 Frontend: Jasmine + Karma unit tests for components and services",
  "📊 Target Coverage: 80-85% line coverage for critical components",
  "🔍 Logging: Comprehensive SLF4J & custom logging for debugging & monitoring",
  "📖 API Docs: Auto-generated Swagger UI for all REST endpoints"
]);

// Slide 9: API Endpoints
addModernContentSlide("🔌 RESTful API Endpoints", "🔌", [
  "🔐 Authentication: POST /api/auth/register, /login with JWT tokens",
  "🍽️ Food Items: GET, POST, PUT, DELETE /api/fooditems with admin controls",
  "📦 Orders: GET, POST /api/orders with real-time status tracking",
  "📈 Analytics: GET /api/analytics for business insights and reports",
  "📚 Documentation: Swagger UI at http://localhost:8080/swagger-ui.html"
]);

// Slide 10: Development Workflow
const devWorkflow = [
  { icon: "🌿", text: "Git Workflow" },
  { icon: "🔬", text: "Testing First" },
  { icon: "📝", text: "Logging/Debug" },
  { icon: "📚", text: "Documentation" },
  { icon: "🔨", text: "Build Process" },
  { icon: "🚀", text: "Deployment Ready" }
];
addFeatureSlide("🔄 Development Workflow", "🔄", devWorkflow);

// Slide 11: Running the Application
addModernContentSlide("🚀 Getting Started", "🚀", [
  "▶️  Backend: mvn spring-boot:run (Port 8080) - High-performance Java server",
  "▶️  Frontend: ng serve (Port 4200) - Modern Angular development server",
  "💾 Database: H2 console at http://localhost:8080/h2-console",
  "📖 API Docs: Swagger at http://localhost:8080/swagger-ui.html",
  "🧪 Testing: mvn test (backend) | ng test --watch=false (frontend)"
]);

// Slide 12: Future Enhancements
const futureFeatures = [
  { icon: "🔔", text: "WebSocket Notifications" },
  { icon: "📱", text: "Mobile Apps" },
  { icon: "💳", text: "Payment Gateways" },
  { icon: "⭐", text: "User Reviews" },
  { icon: "🗺️", text: "Delivery Tracking" },
  { icon: "📈", text: "AI Analytics" }
];
addFeatureSlide("🎯 Future Enhancements", "🎯", futureFeatures);

// Slide 13: Key Achievements & Highlights
addModernContentSlide("🏆 Key Achievements & Highlights", "🏆", [
  "⚡ Team Productivity: 3x faster code scaffold + test generation (4+ hrs/dev/day saved)",
  "🧠 Architecture Understanding: Copilot made intelligent decisions from detailed prompts",
  "📚 Automatic Documentation: Generated API docs & Swagger integration without effort",
  "✅ Test Excellence: 80-85% coverage with edge cases Copilot anticipated",
  "🔐 Security-First: JWT patterns, input validation, CORS configured intelligently",
  "🧹 Code Quality: 40% reduction in duplication via refactoring agents",
  "📖 Framework Mastery: Learned Angular, Spring Boot, RxJS patterns through implementation",
  "⚙️ Zero Boilerplate: Eliminated repetitive controller, service, DTO scaffolding",
  "🛡️ Error Handling: Comprehensive exception strategies generated automatically",
  "⏱️ Timeline: 4-6 weeks → 2 weeks without sacrificing quality"
]);

// Slide 13: Conclusion/Thank You
const finalSlide = prs.addSlide();
addModernBackground(finalSlide);

finalSlide.addText("Thank You! 🙏", {
  x: 0.5, y: 2.2, w: 9, h: 0.9,
  fontSize: 56, bold: true, color: colors.dark, align: "center",
  fontFace: "Arial"
});

finalSlide.addText("Questions & Discussion", {
  x: 0.5, y: 3.2, w: 9, h: 0.6,
  fontSize: 28, color: colors.accent, align: "center"
});

finalSlide.addShape(prs.ShapeType.rect, {
  x: 2.5, y: 3.95, w: 5, h: 0.08,
  fill: { color: colors.accent }
});

finalSlide.addText("BeingInfinite • Built with ❤️ using Spring Boot & Angular", {
  x: 0.5, y: 4.5, w: 9, h: 0.5,
  fontSize: 14, color: colors.dark, align: "center"
});

finalSlide.addText("GitHub: BeingInfinite | Modern Full-Stack Architecture", {
  x: 0.5, y: 5.2, w: 9, h: 0.5,
  fontSize: 12, color: colors.accent, align: "center", italic: true
});

// Save presentation
prs.writeFile({ fileName: "BeingInfinite_Presentation_Modern.pptx" });
console.log("✅ Modern PowerPoint presentation created: BeingInfinite_Presentation_Modern.pptx");
