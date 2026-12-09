# 教学与维护

本目录为结账研究室。用户提问或提交练习时，先按当前问题检索 `teach.mjs`，用 `dist/teaching.mjs` 的教学约定回答。课程开篇及新知识讲解遵循父目录约定：具体场景、白话机制、概念与术语、回到案例逐步示范；深入时先展开新场景或条件，再引入进一步的概念。直接追问先回应问题，按需补场景，不机械重讲整课。适时邀请练习，不把每轮对话变成证据追问或措辞批改。

在本目录执行 `/Users/mrqao/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node teach.mjs --query "当前问题"`；可加 `--stage observe|flow|rules|prototype|prd|analytics`。学生表示不懂时先讲，不要求商家权限或真实付款。资料缺口诚实说明，平台知识不能当成 Gymshark 内部事实。遵循父目录 AGENTS.md 的完整教学约定（如果存在）。

维护后运行 npm test 和离线文件生成；不要把检索排名称为答案正确率。教学功能是本地检索和上下文组装，回答由会话里的模型生成。
