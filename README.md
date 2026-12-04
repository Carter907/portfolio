## My Portfolio!

![License](https://img.shields.io/badge/license-MIT-orange.svg) <!-- Replace with your license -->



<!-- Improved compatibility of back to top link: See: https://github.com/othneildrew/Best-README-Template/pull/73 -->
<a id="readme-top"></a>




<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#knowledge-graphs">Knowledge Graphs</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
  </ol>
</details>



<!-- ABOUT THE PROJECT -->
## About The Project

This repository is my personal portfolio website. It displays my background, skills, and pinned GitHub projects. Next.js and Tailwind CSS were used for its creation.


<!-- GETTING STARTED -->
## Getting Started

To get a local copy up and running follow these simple steps.


### Installation

Clone the repo
   ```sh
   git clone https://github.com/Carter907/portfolio.git
   ```

## Usage

Run the server locally
```sh
npm run dev
```

## Knowledge Graphs

The `/knowledge` route publishes static sites compiled from local Quest (`qst`) knowledge graphs into `public/knowledge/<slug>/` and indexes them in `data/knowledge.json`.

### Prerequisites
- The `qst` CLI must be installed and available on your `PATH`.

### Adding or Updating a Single Graph
Pass one or more local graph directories (each containing a `manifest.yaml`) to `sync:knowledge`:

```sh
npm run sync:knowledge -- ~/path/to/MyGraph
```

By default, this validates the graph with `qst validate`, builds it into `public/knowledge/<slug>/` with `qst build`, and upserts its metadata into `data/knowledge.json`.

### Batch Syncing Multiple Graphs
To avoid retyping paths, create a gitignored `knowledge.sources.local.json` file in the repo root:

```json
[
  {
    "path": "~/path/to/OCaml",
    "slug": "ocaml",
    "repoUrl": "https://github.com/Carter907/ocaml-graph"
  },
  "~/path/to/Compilers"
]
```

Then run:
```sh
npm run sync:knowledge -- --prune
```

Alternatively, point `QST_GRAPHS_DIR` at a parent folder containing multiple graph subdirectories:
```sh
QST_GRAPHS_DIR=~/path/to/graphs npm run sync:knowledge -- --prune
```

### Useful Flags
- `--offline`: Passes `--offline` to `qst build` (reuses cached KaTeX/Mermaid assets without network requests).
- `--skip-validate`: Skips running `qst validate` before building.
- `--prune`: Removes graphs from `public/knowledge/` and `data/knowledge.json` that are not in the current sync list.

### Publishing Changes
After syncing, verify locally (`npm run dev` and visit `/knowledge`), then commit and push:

```sh
git add public/knowledge data/knowledge.json
git commit -m "docs: update knowledge graphs"
git push
```



<!-- ROADMAP -->
## Roadmap

- Create a dual column layout for the Showcase page
- Publish Quest (`qst`) knowledge graphs under `/knowledge`
- Add more written content to all pages


See the [open issues](https://github.com/Carter907/portfolio/issues) for a full list of proposed features (and known issues).




<!-- CONTRIBUTING -->
## Contributing

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement".
Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'feat: amazing feature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request


<!-- LICENSE -->
## License

Source code is distributed under the MIT License. See [`LICENSE`](./LICENSE) for more information.

Personal content, copy, experience details, and branding remain Copyright © 2025–2026 Carter Speerschneider (All Rights Reserved).



<!-- CONTACT -->
## Contact

Project Link: [https://github.com/Carter907/portfolio](https://github.com/Carter907/portfolio)



<!-- ACKNOWLEDGMENTS -->
## Acknowledgments

<p align="right">(<a href="#readme-top">back to top</a>)</p>
