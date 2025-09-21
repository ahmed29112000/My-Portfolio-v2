// GitHub API configuration
const GITHUB_USERNAME = "ahmed29112000";
const PROJECTS_PER_PAGE = 6;
let allRepos = [];
let currentPage = 1;

// Dark mode functionality
const darkModeToggle = document.getElementById("darkModeToggle");
const darkModeIcon = darkModeToggle.querySelector("i");

// Check for saved dark mode preference
const isDarkMode = localStorage.getItem("darkMode") === "true";

// Apply dark mode if enabled
if (isDarkMode) {
  document.body.classList.add("dark-mode");
  darkModeIcon.classList.remove("fa-moon");
  darkModeIcon.classList.add("fa-sun");
}

// Toggle dark mode
darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  // Update icon
  if (document.body.classList.contains("dark-mode")) {
    darkModeIcon.classList.remove("fa-moon");
    darkModeIcon.classList.add("fa-sun");
    localStorage.setItem("darkMode", "true");
  } else {
    darkModeIcon.classList.remove("fa-sun");
    darkModeIcon.classList.add("fa-moon");
    localStorage.setItem("darkMode", "false");
  }
});

// Back to top button functionality
const backToTopButton = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (window.pageYOffset > 300) {
    backToTopButton.classList.add("visible");
  } else {
    backToTopButton.classList.remove("visible");
  }
});

backToTopButton.addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Animated statistics counter
function animateValue(id, start, end, duration) {
  const obj = document.getElementById(id);
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const value = Math.floor(progress * (end - start) + start);
    obj.innerHTML = value + (id === "experience-count" ? "+" : "");
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// Project filtering
const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    // Remove active class from all buttons
    filterButtons.forEach((btn) => btn.classList.remove("active"));

    // Add active class to clicked button
    button.classList.add("active");

    // Get filter value
    const filterValue = button.getAttribute("data-filter");

    // Filter projects (this would be implemented based on your project data)
    console.log(`Filtering by: ${filterValue}`);
    // Actual filtering implementation would go here
  });
});

// CV Download
document.getElementById("downloadCV").addEventListener("click", function (e) {
  // e.preventDefault();
  showNotification("CV download started!");
  // In a real implementation, this would trigger a file download
});

// Toast notification
function showNotification(message) {
  const toast = document.getElementById("toastNotification");
  toast.innerHTML = `<i class="fas fa-check-circle me-2"></i>${message}`;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// Function to fetch GitHub repositories
async function fetchGitHubRepos() {
  const apiUrl = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&direction=desc&per_page=100`;

  try {
    document.getElementById("page-loading").classList.add("active");

    const response = await fetch(apiUrl);
    const repos = await response.json();

    // Filter out forked repositories if needed
    allRepos = repos.filter((repo) => !repo.fork);

    // Initialize pagination
    initPagination();

    // Load first page
    displayPage(1);

    document.getElementById("page-loading").classList.remove("active");

    // Animate statistics
    animateValue("project-count", 0, allRepos.length, 2000);
    animateValue("client-count", 0, 24, 2000);
    animateValue("experience-count", 0, 3, 2000);
    animateValue("github-count", 0, allRepos.length, 2000);
  } catch (error) {
    console.error("Error fetching GitHub repos:", error);
    document.getElementById("github-projects").innerHTML = `
                            <div class="col-12 text-center">
                                <p class="text-danger">Failed to load projects from GitHub. Please check your connection or try again later.</p>
                            </div>
                        `;
    document.getElementById("page-loading").classList.remove("active");
  }
}

// Initialize pagination
function initPagination() {
  const totalPages = Math.ceil(allRepos.length / PROJECTS_PER_PAGE);
  const paginationContainer = document.getElementById("pagination-controls");

  if (totalPages <= 1) {
    paginationContainer.innerHTML = "";
    return;
  }

  let paginationHTML = `
                        <nav aria-label="Projects pagination">
                            <ul class="pagination">
                    `;

  // Previous button
  paginationHTML += `
                        <li class="page-item ${
                          currentPage === 1 ? "disabled" : ""
                        }">
                            <a class="page-link" href="#" aria-label="Previous" onclick="changePage(${
                              currentPage - 1
                            }); return false;">
                                <span aria-hidden="true">&laquo;</span>
                            </a>
                        </li>
                    `;

  // Page numbers - show up to 5 pages with ellipsis if needed
  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  if (startPage > 1) {
    paginationHTML += `
                            <li class="page-item">
                                <a class="page-link" href="#" onclick="changePage(1); return false;">1</a>
                            </li>
                        `;
    if (startPage > 2) {
      paginationHTML += `
                                <li class="page-item disabled">
                                    <a class="page-link" href="#">...</a>
                                </li>
                            `;
    }
  }

  for (let i = startPage; i <= endPage; i++) {
    paginationHTML += `
                            <li class="page-item ${
                              i === currentPage ? "active" : ""
                            }">
                                <a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>
                            </li>
                        `;
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      paginationHTML += `
                                <li class="page-item disabled">
                                    <a class="page-link" href="#">...</a>
                                </li>
                            `;
    }
    paginationHTML += `
                            <li class="page-item">
                                <a class="page-link" href="#" onclick="changePage(${totalPages}); return false;">${totalPages}</a>
                            </li>
                        `;
  }

  // Next button
  paginationHTML += `
                        <li class="page-item ${
                          currentPage === totalPages ? "disabled" : ""
                        }">
                            <a class="page-link" href="#" aria-label="Next" onclick="changePage(${
                              currentPage + 1
                            }); return false;">
                                <span aria-hidden="true">&raquo;</span>
                            </a>
                        </li>
                    `;

  paginationHTML += `
                            </ul>
                        </nav>
                    `;

  paginationContainer.innerHTML = paginationHTML;
}

// Change page function
function changePage(page) {
  // Store current scroll position
  const portfolioSection = document.getElementById("portfolio");
  const scrollPosition = window.scrollY;

  // Show loading indicator
  document.getElementById("page-loading").classList.add("active");

  // Update page after a short delay to allow animation
  setTimeout(() => {
    currentPage = page;
    displayPage(page);
    initPagination();

    // Hide loading indicator
    document.getElementById("page-loading").classList.remove("active");

    // Maintain scroll position
    window.scrollTo(0, scrollPosition);
  }, 300);
}

// Display projects for a specific page
function displayPage(page) {
  const startIndex = (page - 1) * PROJECTS_PER_PAGE;
  const endIndex = startIndex + PROJECTS_PER_PAGE;
  const pageRepos = allRepos.slice(startIndex, endIndex);

  const projectsContainer = document.getElementById("github-projects");

  if (pageRepos.length === 0) {
    projectsContainer.innerHTML = `
                            <div class="col-12 text-center">
                                <p>No projects found.</p>
                            </div>
                        `;
    return;
  }

  let projectsHTML = '<div class="row">';

  pageRepos.forEach((repo, index) => {
    // Format date
    const updatedDate = new Date(repo.updated_at).toLocaleDateString();

    projectsHTML += `
                            <div class="col-lg-4 col-md-6 mb-4 fade-in${
                              index % 2 ? " delay-1" : ""
                            }">
                                <div class="card project-card">
                                    <img src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80" class="card-img-top" alt="${
                                      repo.name
                                    }">
                                    <div class="project-overlay">
                                        <div class="text-center text-white">
                                            <a href="${
                                              repo.html_url
                                            }" target="_blank" class="btn btn-light me-2"><i class="fab fa-github"></i> Code</a>
                                            ${
                                              repo.homepage
                                                ? `<a href="${repo.homepage}" target="_blank" class="btn btn-light"><i class="fas fa-external-link-alt"></i> Live Demo</a>`
                                                : ""
                                            }
                                        </div>
                                    </div>
                                    <div class="card-body">
                                        <h5 class="card-title">${repo.name}</h5>
                                        <p class="card-text">${
                                          repo.description ||
                                          "No description available"
                                        }</p>
                                        <div class="d-flex justify-content-between align-items-center">
                                            <small class="text-muted"><i class="far fa-calendar me-1"></i> ${updatedDate}</small>
                                            <span class="badge bg-primary">${
                                              repo.language || "Code"
                                            }</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;
  });

  projectsHTML += "</div>";
  projectsContainer.innerHTML = projectsHTML;

  // Observe the newly added project cards
  observeElements();
}

// Intersection Observer for scroll animations
function observeElements() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");

          // Animate skill bars if it's the skills section
          if (entry.target.classList.contains("skill-progress")) {
            entry.target.classList.add("animate");
          }
        }
      });
    },
    { threshold: 0.1 }
  );

  // Observe all elements with animation classes
  document
    .querySelectorAll(
      ".fade-in, .slide-in-left, .slide-in-right, .scale-in, .skill-progress"
    )
    .forEach((el) => {
      observer.observe(el);
    });
}

// Form submission
function handleFormSubmit(e) {
  e.preventDefault();
  showNotification("Message sent successfully!");
  document.getElementById("contactForm").reset();
}

// Initialize when page is loaded
document.addEventListener("DOMContentLoaded", function () {
  // Observe elements on page load
  observeElements();

  // Fetch GitHub repos
  fetchGitHubRepos();

  // Smooth scrolling for navigation links
  document.querySelectorAll("a.nav-link").forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      const targetElement = document.querySelector(targetId);
      window.scrollTo({
        top: targetElement.offsetTop - 80,
        behavior: "smooth",
      });
    });
  });

  // Navbar background on scroll
  window.addEventListener("scroll", function () {
    const navbar = document.querySelector(".navbar");
    if (window.scrollY > 50) {
      navbar.style.background = "var(--nav-bg)";
      navbar.style.boxShadow = "0 5px 15px rgba(0, 0, 0, 0.1)";
    } else {
      navbar.style.background = "var(--nav-bg)";
      navbar.style.boxShadow = "none";
    }
  });

  // Form submission
  document
    .getElementById("contactForm")
    .addEventListener("submit", handleFormSubmit);
});
