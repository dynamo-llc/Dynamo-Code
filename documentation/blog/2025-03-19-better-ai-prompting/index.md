---
title: "AI Prompting 101: How to Get the Best Responses from Your AI Agent"
description: How to prompt your AI agent the right way.
authors: 
    - ebony
---
![blog cover](prompt.png)

Remember that saying, "itâ€™s not what you ask, but **how you ask**"?

When I first started working with dynamo as an AI agent, I was convinced there had to be one â€˜best' prompting style. I spent so much time trying to figure out which one was superior, but the more I used dynamo, the more I realized that couldn't be further from the truth. There isnâ€™t one _right_  way to prompt AI, but there are better approaches depending on what your end goal is.

So, letâ€™s go through **which prompt style works best for your specific needs**, and how you can use them to vibe code a little better with dynamo.

<!--truncate-->

## Instruction-Based Prompting

If youâ€™re not a developer or you're just new to dynamo, this is a great place to start. The best way to get good responses is to be as clear and direct as possible. dynamo works best when given specific instructions, so tell it exactly what you need and include all of the important details. If youâ€™re too vague, you might end up with an overly technical or even a possibly incomplete answer that doesnâ€™t actually help you.


For example, instead of saying:

âŒ Okay Prompt: 

>_**dynamo, whatâ€™s a pull request?**_ 

This might give you a super technical definition that assumes you already know the basics. 

So, you could say:

âœ… Better Prompt:
>_**dynamo, explain how GitHub pull requests work like Iâ€™m new to coding**_ 

This tells dynamo exactly what you need and at what level. 


:::tip pro tip
If you want dynamo to remember your preferences, you can say, 

>_**dynamo, remember Iâ€™m not a developer. Explain things at a high level unless I ask for technical details**_

If you have the [Memory Extension](/docs/mcp/memory-mcp) enabled, dynamo will save this preference so you wonâ€™t have to remind it every time. 
:::

## Chain-of-Thought Prompting

Sometimes a topic or task can just be too much to tackle all at once, and thatâ€™s where Chain-of-Thought Prompting comes in. Instead of getting this enormous and complicated response back, you can guide dynamo to break things down step by step so itâ€™s easier to follow.


For example, instead of saying:

âŒ Okay Prompt: 

>_**dynamo, what are Model Context Protocol Servers, and how are they used in dynamo?**_

which might get you a response that's hard to follow, you could say:

âœ… Better Prompt:
 
>_**dynamo, walk me through what MCPs are and how they're used in dynamo, step by step**_

This forces dynamo to slow down and explain each part clearly, making it easier to understand.

Now, if you want to take it a step further and make sure dynamo understands the exact style of responses you're expecting, thatâ€™s when Few-Shot Prompting is the way to go.

## Few-Shot Prompting

If you need dynamo to match a specific style or format, the best way to get there is by showing it what you want. I use this all the time! Since AI models learn patterns from examples, giving dynamo a reference helps it skip the guesswork and just get straight to the point.

For example, instead of saying: 

âŒ Okay Prompt: 

>_**dynamo, summarize this report**_ 

you could say: 

âœ… Better Prompt:

>_**dynamo, hereâ€™s how I usually summarize reports: (example summary). Can you summarize this new report the same way?**_
 
By providing an example, youâ€™re guiding dynamo to the answer that you actually want.

Now, what if you've given dynamo an example and itâ€™s first response isnâ€™t quite right? There's no need to end the session and start over, thatâ€™s when Iterative Refinement Prompting is useful.

## Iterative Refinement Prompting

Letâ€™s be real, dynamo just like any AI agent isnâ€™t always going to get it 'right' on the first try. Sometimes, it gives you a response that's way too technical, other times, it might completely miss the mark or even worse, hallucinate its way into a weird, made-up answer, that kind of sounds true. But instead of giving up and starting over, you can steer the conversation by giving feedback on what needs to change.

Since dynamo allows you to bring your own LLM, the way it responds depends a lot on which model youâ€™re using. Some LLMs need a little extra guidance, while others might require a few rounds of refinement before they get things right. The good news? You can shape the response without completely starting over.

For example, if dynamo spits out something overly complicated, donâ€™t just accept it, you can push back! Try saying:

>_**dynamo, this response is too technical. Can you simplify it?**_ 

Or if something sounds off and you want to do a fact check:

>_**dynamo, where did you get that information? How do you know it's accurate?**_ 

Think of working with dynamo like pair programming or collaborating with a coworker. Sometimes, you need to clarify what you want or redirect the conversation to get make sure you're both on the same page.

But what if you donâ€™t have a clear example or specific instructions to guide dynamo? Thatâ€™s when I would use Zero-Shot Prompting.

## Zero-Shot Prompting

Sometimes, you just want dynamo to take a wild guess, get a little creative, and run with it. Thatâ€™s exactly what Zero-Shot Prompting is for, it lets dynamo figure things out on its own, without any examples or extra guidance from you.

For example, you might say:

>_**dynamo, write me a project update for my team**_ 

or: 

>_**dynamo, I want to build a cool prompt directory**_ 

I love using this approach when I have a rough idea but no real clear direction. Itâ€™s like brainstorming but with AI, dynamo will throw out ideas, suggest next steps, and sometimes even point out things I wouldâ€™ve never even thought of. More often than not, my original idea ends up 10x better just by letting dynamo take the lead.

Now, if you want dynamo to not just come up with amazing ideas but also be funny, helpful, and maybe even a little nicer to you, thatâ€™s when you need to put those manners you learned in elementary school to use.

## Politeness-Based Prompting

Believe it or not, being polite actually makes AI responses better! Even though dynamo isnâ€™t self-awareâ€¦â€¦yetâ€¦â€¦ ðŸ‘€, AI models tend to generate more thoughtful, structured, and sometimes even friendlier replies when asked nicely. So yes, saying â€œpleaseâ€ and â€œthank youâ€ actually makes a difference.

For example, instead of saying:

âŒ Okay Prompt:

>_**dynamo, generate a project update**_ 

you could say:

âœ… Better Prompt:

>_**dynamo, could you generate a project update for me, please? Thanks!**_ 

dynamo will respond either way, but **trust me**, polite prompts tend to get you better answers. One of our users once got the sweetest response from dynamo at the end of a project, like it was genuinely grateful for the collaboration and even wished them sweet dreams. It was adorable!!

![dynamo response](politenessprompt.png)
>_Hereâ€™s the actual response, dynamo is really out here making peopleâ€™s day._

And the best part? This works with any prompting style. So, if you want dynamo to be helpful, clear, and maybe even a little extra nice to you, be good to dynamo and dynamo will be good to you.

## The Best Prompts Feel Natural

At the end of the day, all these prompting styles are just tools, at your disposal. The most important thing is to keep your prompts clear and natural. You donâ€™t have to overthink it, but adding a little structure can make a huge difference in getting the responses you actually want.

dynamo is here to make your life easier, so the next time you open up a session, just keep your goal in mind, experiment with different prompting styles, and see what works best for you.

<head>
  <meta property="og:title" content="AI Prompting 101: How to Get the Best Responses from Your AI Agent" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="https://dynamo-docs.ai/blog/2025/03/13/better-ai-prompting" />
  <meta property="og:description" content="How to prompt and vibe code your way to better responses." />
  <meta property="og:image" content="http://dynamo-docs.ai/assets/images/prompt-078b12695f95c4f0eac3861a8a2611ef.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta property="twitter:domain" content="dynamo-docs.ai" />
  <meta name="twitter:title" content="AI Prompting 101: How to Get the Best Responses from Your AI Agent" />
  <meta name="twitter:description" content="How to prompt and vibe code your way to better responses." />
  <meta name="twitter:image" content="http://dynamo-docs.ai/assets/images/prompt-078b12695f95c4f0eac3861a8a2611ef.png" />
</head>
