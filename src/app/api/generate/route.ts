import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { slaType, period, targetSla, actualMetrics } = await req.json();
    if (!slaType?.trim() || !period?.trim()) {
      return NextResponse.json({ error: "SLA type and period are required." }, { status: 400 });
    }
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: `You are an SLA operations expert specializing in service level monitoring, uptime analysis, and customer success reporting. Generate professional SLA performance reports with traffic-light dashboards.` },
        {
          role: "user",
          content: `Generate a comprehensive SLA monitoring report for:

**SLA Type:** ${slaType}
**Reporting Period:** ${period}
**Target SLA Threshold:** ${targetSla || "99.9% uptime / 4 hour response"}
**Actual Metrics:** ${actualMetrics || "Provide what you know (e.g., uptime 99.7%, avg response 6.2 hours)"}

Generate a detailed SLA report including:

## Executive Summary
- SLA compliance status (Green/Yellow/Red)
- Period overview
- Key headline metrics

## Traffic Light Dashboard
Provide a visual traffic light summary:
🟢 MET: [list metrics that met target]
🟡 AT RISK: [list metrics within 0.5% of breach]
🔴 BREACHED: [list metrics that breached SLA]

## SLA Metrics Breakdown
For each SLA metric:
| Metric | Target | Actual | Status | Variance |
Detail the performance against target.

## Breach Analysis
- Number of SLA breaches
- Total duration of breaches
- Root cause categories
- Business impact (revenue, customer satisfaction)

## Trend Analysis
- Month-over-month comparison
- Quarter-over-quarter trajectory
- Seasonal patterns (if identifiable)

## Improvement Recommendations
Top 5 actionable recommendations to improve SLA compliance, ordered by impact.

## Customer Communication Template
Draft email/notification to affected customers explaining SLA breach and remediation timeline.

Format everything clearly with ### headers and tables.`,
        },
      ],
      max_tokens: 1300,
      temperature: 0.7,
    });
    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Generation failed." }, { status: 500 });
  }
}
