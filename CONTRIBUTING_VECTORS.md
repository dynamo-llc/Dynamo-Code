# ðŸ³ Contributing vectors to dynamo Cookbook

Thank you for your interest in contributing to the dynamo vector Cookbook! This guide will walk you through the process of submitting your own vector.

## ðŸš€ Quick Start

1. [Fork this repository](https://github.com/aaif-dynamo/dynamo/fork)
2. Add your vector file here: `documentation/src/pages/vectors/data/vectors/`
3. Create a pull request

## ðŸ“‹ Step-by-Step Guide

### Step 1: Fork the Repository

Click the **"Fork"** button at the top of this repository to create your own copy.

### Step 2: Create Your vector File

1. **Navigate to**: `documentation/src/pages/vectors/data/vectors/`
2. **Create a new file**: `your-vector-name.yaml`
3. **Important**: Choose a unique filename that describes your vector

**Example**: For a web scraping vector, create `web-scraper.yaml`

### Step 3: Write Your vector

Use this template structure:

```yaml
# Required fields
version: 1.0.0
title: "Your vector Name"  # Should match your filename
description: "Brief description of what your vector does"
instructions: "Detailed instructions for what the vector should accomplish"
author:
  contact: "your-github-username"
extensions:
  - type: builtin
    name: developer
activities:
  - "Main activity 1"
  - "Main activity 2"
  - "Main activity 3"
prompt: |
  Detailed prompt describing the task step by step.
  
  Use {{ parameter_name }} to reference parameters.
  
  Be specific and clear about what should be done.

# Optional fields
parameters:
  - key: parameter_name
    input_type: string
    requirement: required
    description: "Description of this parameter"
    value: "default_value"
  - key: optional_param
    input_type: string
    requirement: optional
    description: "Description of optional parameter"
    default: "default_value"
```

ðŸ“š **Need help with the format?** Check out the [vector Reference Guide](https://dynamo-docs.ai/docs/guides/vectors/vector-reference) or [existing vectors](documentation/src/pages/vectors/data/vectors/) for examples.

### Step 4: Create a Pull Request

1. **Commit your changes** in your forked repository
2. **Go to the original repository** and click "New Pull Request"
3. **Fill out the PR template**

### Step 5: Wait for Review

Our team will:
1. âœ… **Validate** your vector automatically
2. ðŸ‘€ **Review** for quality and usefulness
3. ðŸ”’ **Security scan** (if approved for review)
4. ðŸŽ‰ **Merge** your vector!

## âœ… vector Requirements

Your vector should:

- [ ] **Work correctly** - Test it before submitting
- [ ] **Be useful** - Solve a real problem or demonstrate a valuable workflow
- [ ] **Follow the format** - Refer to the [vector Reference Guide](https://dynamo-docs.ai/docs/guides/vectors/vector-reference)
- [ ] **Have a unique filename** - No conflicts with existing vector files

### ðŸ“ **Naming Guidelines:**
- **Filename**: Choose a descriptive, unique filename (e.g., `web-scraper.yaml`)
- **Title**: Should match your filename (e.g., `"Web Scraper"`)

## ðŸ” vector Validation

Your vector will be automatically validated for:

- âœ… **Correct YAML syntax**
- âœ… **Required fields present**
- âœ… **Proper structure**
- âœ… **Security compliance**

If validation fails, you'll get helpful feedback in the PR comments.

## ðŸŽ¯ vector Ideas

Need inspiration? Consider vectors for:

- **Web scraping** workflows
- **Data processing** pipelines
- **API integration** tasks
- **File management** automation
- **Code generation** helpers
- **Testing** and validation
- **Deployment** processes

## ðŸ†˜ Need Help?

- ðŸ“– **Browse existing vectors** for examples
- ðŸ’¬ **Ask questions** in your PR
- ðŸ› **Report issues** if something isn't working
- ðŸ“š **Check the docs** at [dynamo-docs.ai](https://dynamo-docs.ai/docs/guides/vectors/)

## ðŸ¤ Community Guidelines

- Keep vectors focused and practical
- Share knowledge and learn from others

---

**Ready to contribute?** [Fork the repo](https://github.com/aaif-dynamo/dynamo/fork) and start creating! 

*Questions? Ask in your PR or hop into [discord](https://discord.gg/dynamo-oss) - we're here to help!* ðŸ’™

