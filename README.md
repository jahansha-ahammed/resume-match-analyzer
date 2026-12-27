# 🎯 Resume Match Analyzer
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-blue?style=for-the-badge)](https://jahansha-ahammed.github.io/resume-match-analyzer/)
**Live Demo:** [https://jahansha-ahammed.github.io/resume-match-analyzer/](https://jahansha-ahammed.github.io/resume-match-analyzer/)

A fast, privacy-first web app that compares your resume against any job description directly in your browser. Zero backend, zero sign-ups, zero data uploads.

## ✨ Features

- **Instant Match Score (%)** with an animated gauge and clear verdict
- **Weighted Breakdown:** Key technical skills match, overall keyword coverage, and quantified impact signals
- **Matched vs. Missing Keywords:** Highlighted side-by-side so you can tailor your resume in minutes
- **Actionable Recommendations:** Practical tips based on your actual gaps and resume length
- **File Upload Support:** Paste text directly or upload `.txt` / `.md` files
- **Export Results:** Copy the report or download it as a `.txt` file
- **Dark / Light Mode** and responsive mobile layout

## 🚀 How to Run Locally

No build step or dependencies required.

1. Clone or download this repository:
   ```bash
   git clone https://github.com/jahansha-ahammed/resume-match-analyzer.git
   cd resume-match-analyzer
   ```
2. Open `index.html` in any modern web browser.

## 🌐 Deploy on GitHub Pages

1. Go to your repository on GitHub.
2. Open **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`.
4. Click **Save** and wait ~1 minute for your live link.

## 📁 Project Structure

```text
resume-match-analyzer/
├── index.html   # App markup and layout
├── style.css    # Responsive dark/light theme styling
├── app.js       # Keyword extraction, scoring, and export logic
├── README.md    # Documentation
├── LICENSE      # MIT License
└── .gitignore   # Ignored OS/editor files
```

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to open a pull request or add new skill dictionaries to `app.js`.

## 📄 License

Distributed under the [MIT License](LICENSE).
