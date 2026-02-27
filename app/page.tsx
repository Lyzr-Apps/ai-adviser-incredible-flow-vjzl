'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  FiTrendingUp,
  FiDollarSign,
  FiPieChart,
  FiShield,
  FiSend,
  FiClock,
  FiSettings,
  FiMessageCircle,
  FiSearch,
  FiChevronDown,
  FiChevronUp,
  FiPlus,
  FiUser,
  FiCalendar,
  FiTarget,
  FiBarChart2,
  FiBookOpen,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw
} from 'react-icons/fi'

// ============================================================
// CONSTANTS
// ============================================================

const MANAGER_AGENT_ID = '69a13ef29269691e86548697'

const AGENTS_INFO = [
  { id: '69a13ef29269691e86548697', name: 'Advisory Coordinator', role: 'Manager - Routes queries across financial domains', icon: FiDollarSign },
  { id: '69a13edee7aca51c75048290', name: 'Investment Analyst', role: 'Portfolio analysis & strategy', icon: FiTrendingUp },
  { id: '69a13ede2ffb8028d20a208d', name: 'Retirement Planning', role: 'Retirement projections & planning', icon: FiTarget },
  { id: '69a13ede356416effea7bfb6', name: 'Budget & Expense', role: 'Budget optimization & tracking', icon: FiPieChart },
  { id: '69a13ede2ffb8028d20a208f', name: 'Tax Optimization', role: 'Tax strategy & deductions', icon: FiShield },
]

const DOMAIN_TAGS = [
  { label: 'Investment', icon: FiTrendingUp, color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  { label: 'Retirement', icon: FiTarget, color: 'bg-blue-100 text-blue-800 border-blue-300' },
  { label: 'Budget', icon: FiPieChart, color: 'bg-amber-100 text-amber-800 border-amber-300' },
  { label: 'Tax', icon: FiShield, color: 'bg-violet-100 text-violet-800 border-violet-300' },
]

const EXAMPLE_PROMPTS = [
  { text: "Client is 50, earns $200K, wants to retire in 10 years -- what's the plan?", tags: ['Retirement', 'Investment'] },
  { text: 'Review a moderate-risk portfolio for a 35-year-old with $100K to invest', tags: ['Investment'] },
  { text: 'Client earns $150K, has $30K in debt -- create a budget plan', tags: ['Budget'] },
  { text: 'What tax optimization strategies for a couple filing jointly earning $250K?', tags: ['Tax'] },
]

const SAMPLE_RESPONSE = {
  executive_summary: "**Comprehensive Financial Assessment:** Based on the client profile -- age 45, annual income $180,000, current savings of $350,000 -- the overall financial health is moderate with significant growth potential. Key areas requiring attention include retirement gap of approximately $450,000, portfolio rebalancing toward growth assets, and tax optimization through maximized retirement contributions.\n\n- Current net worth trajectory: Positive\n- Risk tolerance: Moderate-aggressive\n- Financial wellness score: 72/100",
  investment_strategy: "### Portfolio Allocation Recommendations\n\n**Current vs. Recommended Allocation:**\n- US Large Cap Equities: 35% (currently 45% -- reduce)\n- International Equities: 20% (currently 10% -- increase)\n- Fixed Income: 20% (currently 30% -- reduce)\n- Real Estate (REITs): 10% (currently 5% -- increase)\n- Alternative Investments: 10% (currently 5% -- increase)\n- Cash Reserves: 5% (currently 5% -- maintain)\n\n**Specific Vehicle Recommendations:**\n1. **Vanguard Total Stock Market (VTI)** -- Core US equity position\n2. **iShares MSCI ACWI ex US (ACWX)** -- International diversification\n3. **Vanguard Total Bond Market (BND)** -- Fixed income stability\n4. **Schwab US REIT ETF (SCHH)** -- Real estate exposure\n\n**Risk Considerations:**\n- Market volatility protection through diversification\n- Dollar-cost averaging for new contributions\n- Annual rebalancing schedule recommended",
  retirement_plan: "### Retirement Readiness Analysis\n\n**Current Status:**\n- Target retirement age: 60 (15 years away)\n- Current retirement savings: $350,000\n- Monthly contribution: $1,500\n- Employer match: 6% of salary\n\n**Projected Outcomes:**\n- At current pace: $1.2M by age 60\n- Required for comfortable retirement: $1.65M\n- **Gap: approximately $450,000**\n\n**Recommended Actions:**\n1. Increase 401(k) contribution to maximum ($23,000/year)\n2. Open and max Backdoor Roth IRA ($7,000/year)\n3. Consider HSA contributions for triple tax advantage\n4. Target monthly savings increase of $800\n\n**Timeline Milestones:**\n- Year 1-3: Build emergency fund to 6 months, max retirement accounts\n- Year 4-8: Focus on catch-up contributions, reassess allocation\n- Year 9-15: Gradually shift to more conservative allocation",
  budget_analysis: "### Budget & Cash Flow Analysis\n\n**Monthly Income:** $15,000 (gross) / $10,800 (net)\n\n**Current Expense Breakdown:**\n- Housing (mortgage + insurance): $3,200 (30%)\n- Transportation: $850 (8%)\n- Food & Dining: $1,100 (10%)\n- Healthcare: $450 (4%)\n- Utilities & Services: $380 (3.5%)\n- Entertainment: $600 (5.5%)\n- Savings & Investments: $1,500 (14%)\n- Debt Payments: $800 (7.5%)\n- Discretionary: $1,920 (17.5%)\n\n**Optimization Opportunities:**\n1. Reduce discretionary spending by $500/month -- redirect to investments\n2. Refinance auto loan to save $120/month\n3. Bundle insurance policies -- estimated savings $80/month\n4. Review subscription services -- potential savings $150/month\n\n**Impact:** Additional $850/month toward financial goals = $10,200/year",
  tax_optimization: "### Tax Strategy Recommendations\n\n**Current Tax Profile:**\n- Filing status: Married Filing Jointly\n- Marginal tax bracket: 24%\n- Effective tax rate: 18.5%\n\n**Optimization Strategies:**\n1. **Maximize Pre-Tax Contributions**\n   - 401(k): $23,000 -- saves $5,520 in taxes\n   - HSA: $8,300 (family) -- saves $1,992\n\n2. **Tax-Loss Harvesting**\n   - Review portfolio quarterly for harvesting opportunities\n   - Estimated annual tax savings: $1,500-$3,000\n\n3. **Charitable Giving Strategy**\n   - Consider donor-advised fund for bunching deductions\n   - Donate appreciated securities directly\n\n4. **Roth Conversion Ladder**\n   - Convert $20,000-$30,000 annually staying within 24% bracket\n   - Creates tax-free income stream in retirement\n\n**Estimated Annual Tax Savings: $9,000 - $12,500**",
  cross_domain_insights: "### Integrated Financial Insights\n\n**Key Synergies Identified:**\n\n1. **Tax-Retirement Connection:** Maximizing pre-tax retirement contributions simultaneously reduces current tax burden by $7,500+ while accelerating retirement savings.\n\n2. **Budget-Investment Pipeline:** The $850/month freed from budget optimization, if invested at 7% average return, grows to approximately $180,000 over 15 years -- closing 40% of the retirement gap.\n\n3. **Tax-Investment Efficiency:** Placing high-yield bonds in tax-advantaged accounts and equities in taxable accounts improves after-tax returns by an estimated 0.3-0.5% annually.\n\n4. **Risk-Budget Balance:** The 6-month emergency fund target protects the investment portfolio from forced liquidation during market downturns.",
  next_steps: "### Recommended Action Plan\n\n**Immediate (Next 30 Days):**\n1. Increase 401(k) contribution to $23,000/year\n2. Open Backdoor Roth IRA and fund for current year\n3. Review and cancel unnecessary subscriptions\n\n**Short-Term (1-3 Months):**\n1. Rebalance investment portfolio to recommended allocation\n2. Set up automatic monthly investment transfers\n3. Refinance auto loan at lower rate\n4. Bundle insurance policies\n\n**Medium-Term (3-12 Months):**\n1. Establish donor-advised fund if charitable giving is planned\n2. Implement tax-loss harvesting strategy\n3. Build emergency fund to 6-month target\n\n**Annual Review Points:**\n- Portfolio rebalancing (January)\n- Tax planning review (October)\n- Insurance coverage assessment (March)\n- Retirement projection update (July)",
}

// ============================================================
// TYPES
// ============================================================

interface AdvisoryResponse {
  executive_summary?: string
  investment_strategy?: string
  retirement_plan?: string
  budget_analysis?: string
  tax_optimization?: string
  cross_domain_insights?: string
  next_steps?: string
}

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  parsedResponse?: AdvisoryResponse | null
  timestamp: string
  isLoading?: boolean
  isError?: boolean
  errorMessage?: string
}

interface Session {
  id: string
  title: string
  preview: string
  date: string
  messages: Message[]
  tags: string[]
}

interface SettingsState {
  advisorName: string
  riskTolerance: string
  defaultFocus: string[]
  autoNaming: boolean
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// MARKDOWN RENDERER
// ============================================================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5 leading-relaxed">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 font-serif tracking-wide">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 font-serif tracking-wide">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 font-serif tracking-wide">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm leading-relaxed">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (line.startsWith('   '))
          return (
            <p key={i} className="text-sm leading-relaxed ml-6 text-muted-foreground">
              {formatInline(line.trim())}
            </p>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ============================================================
// HELPER: generate unique IDs
// ============================================================

function generateId() {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36)
}

// ============================================================
// COLLAPSIBLE DOMAIN SECTION
// ============================================================

function DomainSection({
  title,
  icon: Icon,
  content,
  defaultOpen,
  accentColor,
}: {
  title: string
  icon: React.ComponentType<{ className?: string }>
  content: string
  defaultOpen?: boolean
  accentColor?: string
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen ?? false)

  if (!content || content.trim().length === 0) return null

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <button className={cn("w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 hover:shadow-sm group", accentColor ?? 'bg-secondary/60 hover:bg-secondary')}>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-md bg-primary/10">
              <Icon className="w-4 h-4 text-primary" />
            </div>
            <span className="font-semibold text-sm font-serif tracking-wide text-foreground">{title}</span>
          </div>
          {isOpen ? (
            <FiChevronUp className="w-4 h-4 text-muted-foreground transition-transform duration-200" />
          ) : (
            <FiChevronDown className="w-4 h-4 text-muted-foreground transition-transform duration-200" />
          )}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="px-4 py-3 text-foreground">
          {renderMarkdown(content)}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

// ============================================================
// AI RESPONSE CARD
// ============================================================

function AdvisoryResponseCard({ response }: { response: AdvisoryResponse }) {
  return (
    <div className="space-y-3">
      {(response?.executive_summary ?? '').trim().length > 0 && (
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border/40">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-md bg-primary/10">
              <FiBarChart2 className="w-4 h-4 text-primary" />
            </div>
            <h3 className="font-semibold text-sm font-serif tracking-wide">Executive Summary</h3>
          </div>
          <div className="text-foreground">
            {renderMarkdown(response.executive_summary ?? '')}
          </div>
        </div>
      )}

      <DomainSection
        title="Investment Strategy"
        icon={FiTrendingUp}
        content={response?.investment_strategy ?? ''}
        accentColor="bg-emerald-50/70 hover:bg-emerald-100/70"
      />
      <DomainSection
        title="Retirement Plan"
        icon={FiTarget}
        content={response?.retirement_plan ?? ''}
        accentColor="bg-blue-50/70 hover:bg-blue-100/70"
      />
      <DomainSection
        title="Budget Analysis"
        icon={FiPieChart}
        content={response?.budget_analysis ?? ''}
        accentColor="bg-amber-50/70 hover:bg-amber-100/70"
      />
      <DomainSection
        title="Tax Optimization"
        icon={FiShield}
        content={response?.tax_optimization ?? ''}
        accentColor="bg-violet-50/70 hover:bg-violet-100/70"
      />
      <DomainSection
        title="Cross-Domain Insights"
        icon={FiBookOpen}
        content={response?.cross_domain_insights ?? ''}
        accentColor="bg-rose-50/70 hover:bg-rose-100/70"
      />

      {(response?.next_steps ?? '').trim().length > 0 && (
        <div className="bg-card rounded-lg p-4 shadow-sm border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-md bg-primary/10">
              <FiCheckCircle className="w-4 h-4 text-primary" />
            </div>
            <h3 className="font-semibold text-sm font-serif tracking-wide">Next Steps</h3>
          </div>
          <div className="text-foreground">
            {renderMarkdown(response.next_steps ?? '')}
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================
// LOADING SKELETON
// ============================================================

function LoadingSkeleton() {
  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full bg-primary/10 animate-pulse" />
        <span className="text-sm text-muted-foreground animate-pulse">Analyzing across financial domains...</span>
      </div>
      <Skeleton className="h-24 w-full rounded-lg" />
      <Skeleton className="h-10 w-full rounded-lg" />
      <Skeleton className="h-10 w-full rounded-lg" />
      <Skeleton className="h-10 w-full rounded-lg" />
      <Skeleton className="h-10 w-full rounded-lg" />
    </div>
  )
}

// ============================================================
// WELCOME SCREEN
// ============================================================

function WelcomeScreen({ onSelectPrompt }: { onSelectPrompt: (text: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-12">
      <div className="p-4 rounded-2xl bg-primary/10 mb-6">
        <FiDollarSign className="w-10 h-10 text-primary" />
      </div>
      <h2 className="text-2xl font-bold font-serif tracking-wide mb-2 text-center">WealthWise AI</h2>
      <p className="text-muted-foreground text-sm mb-8 text-center max-w-md leading-relaxed">
        Your AI-powered financial advisory assistant. Describe your client&apos;s situation to receive comprehensive advice across investment, retirement, budgeting, and tax domains.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
        {EXAMPLE_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(prompt.text)}
            className="text-left p-4 rounded-xl bg-card border border-border/40 shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 group"
          >
            <p className="text-sm text-foreground leading-relaxed mb-2">{prompt.text}</p>
            <div className="flex gap-1.5 flex-wrap">
              {prompt.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs font-normal">{tag}</Badge>
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ============================================================
// AGENT STATUS PANEL
// ============================================================

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="shadow-md border-border/40">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-xs font-serif tracking-wide flex items-center gap-1.5">
          <FiSettings className="w-3.5 h-3.5" /> AI Advisory Network
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-1">
        <div className="space-y-1.5">
          {AGENTS_INFO.map((agent) => {
            const AgentIcon = agent.icon
            const isActive = activeAgentId === agent.id
            return (
              <div
                key={agent.id}
                className={cn('flex items-center gap-2 py-1.5 px-2 rounded-md text-xs transition-colors', isActive ? 'bg-primary/10' : '')}
              >
                <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', isActive ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30')} />
                <AgentIcon className="w-3 h-3 flex-shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <span className={cn('font-medium block truncate', isActive ? 'text-primary' : 'text-foreground')}>{agent.name}</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================
// HISTORY SCREEN COMPONENT (proper hooks usage)
// ============================================================

function HistoryScreen({
  sessions,
  historySearch,
  setHistorySearch,
  filteredSessions,
  onContinueSession,
  onDeleteSession,
}: {
  sessions: Session[]
  historySearch: string
  setHistorySearch: (v: string) => void
  filteredSessions: Session[]
  onContinueSession: (id: string) => void
  onDeleteSession: (id: string) => void
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const historySession = sessions.find((s) => s.id === selectedId) ?? null

  return (
    <div className="flex h-full">
      <div className="w-80 border-r border-border/30 flex flex-col bg-card/30">
        <div className="px-4 py-4 border-b border-border/30">
          <h2 className="text-lg font-bold font-serif tracking-wide mb-3">Consultation History</h2>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search sessions..."
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              className="pl-9 text-sm bg-background border-border/60"
            />
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-3 space-y-1.5">
            {filteredSessions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No sessions found</p>
            ) : (
              filteredSessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => setSelectedId(session.id)}
                  className={cn('w-full text-left p-3 rounded-lg transition-colors', selectedId === session.id ? 'bg-primary/10 border border-primary/20' : 'hover:bg-secondary/60')}
                >
                  <p className="text-sm font-medium truncate">{session.title}</p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">{session.preview || 'Empty session'}</p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="text-xs text-muted-foreground">
                      {session.date ? new Date(session.date).toLocaleDateString() : ''}
                    </span>
                    {Array.isArray(session.tags) && session.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs font-normal py-0">{tag}</Badge>
                    ))}
                  </div>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 flex flex-col">
        {historySession ? (
          <>
            <div className="px-6 py-4 border-b border-border/30 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-serif tracking-wide">{historySession.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {historySession.date ? new Date(historySession.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''}
                  {' -- '}
                  {(historySession.messages?.length ?? 0)} messages
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => onContinueSession(historySession.id)} className="gap-1.5 text-xs">
                  <FiMessageCircle className="w-3 h-3" /> Continue
                </Button>
                <Button variant="outline" size="sm" onClick={() => { onDeleteSession(historySession.id); setSelectedId(null) }} className="text-xs text-destructive hover:text-destructive">
                  Delete
                </Button>
              </div>
            </div>
            <ScrollArea className="flex-1 px-6 py-4">
              <div className="space-y-4 max-w-3xl">
                {Array.isArray(historySession.messages) && historySession.messages.map((msg) => (
                  <div key={msg.id}>
                    {msg.role === 'user' ? (
                      <div className="flex justify-end">
                        <div className="max-w-xl bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-3 shadow-md">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    ) : msg.isError ? (
                      <div className="flex justify-start">
                        <div className="max-w-xl bg-destructive/10 border border-destructive/30 rounded-2xl rounded-bl-md px-4 py-3">
                          <p className="text-sm text-destructive">{msg.errorMessage ?? 'Error'}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-start">
                        <div className="max-w-2xl w-full">
                          {msg.parsedResponse ? (
                            <AdvisoryResponseCard response={msg.parsedResponse} />
                          ) : (
                            <div className="bg-card rounded-2xl rounded-bl-md p-4 shadow-sm border border-border/40">
                              {renderMarkdown(msg.content ?? '')}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <FiClock className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">Select a session to view its transcript</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default function Page() {
  // Navigation
  const [activeScreen, setActiveScreen] = useState<'consultation' | 'history' | 'settings'>('consultation')

  // Sessions
  const [sessions, setSessions] = useState<Session[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)

  // Chat
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  // Sample data
  const [showSampleData, setShowSampleData] = useState(false)

  // Settings
  const [settings, setSettings] = useState<SettingsState>({
    advisorName: '',
    riskTolerance: 'moderate',
    defaultFocus: [],
    autoNaming: true,
  })

  // History search
  const [historySearch, setHistorySearch] = useState('')

  // Sidebar
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Refs
  const chatEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Load sessions from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('wealthwise_sessions')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSessions(parsed)
          setActiveSessionId(parsed[0]?.id ?? null)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Save sessions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('wealthwise_sessions', JSON.stringify(sessions))
    } catch {
      // ignore
    }
  }, [sessions])

  // Sample data injection
  useEffect(() => {
    if (showSampleData && sessions.length === 0) {
      const sampleSession: Session = {
        id: generateId(),
        title: 'Retirement Planning - 45yo, $180K',
        preview: 'Comprehensive assessment for 45-year-old client earning $180K...',
        date: new Date().toISOString(),
        messages: [
          {
            id: generateId(),
            role: 'user',
            content: 'My client is 45, earns $180,000, has $350,000 in retirement savings, and wants to retire at 60. Please provide a comprehensive financial plan.',
            timestamp: new Date().toISOString(),
          },
          {
            id: generateId(),
            role: 'assistant',
            content: '',
            parsedResponse: SAMPLE_RESPONSE,
            timestamp: new Date().toISOString(),
          },
        ],
        tags: ['Investment', 'Retirement', 'Budget', 'Tax'],
      }
      setSessions([sampleSession])
      setActiveSessionId(sampleSession.id)
    }
  }, [showSampleData, sessions.length])

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [sessions, activeSessionId])

  // Active session
  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null
  const activeMessages = activeSession?.messages ?? []

  // Create new session
  const createNewSession = useCallback(() => {
    const newSession: Session = {
      id: generateId(),
      title: 'New Consultation',
      preview: '',
      date: new Date().toISOString(),
      messages: [],
      tags: [],
    }
    setSessions((prev) => [newSession, ...prev])
    setActiveSessionId(newSession.id)
    setActiveScreen('consultation')
  }, [])

  // Toggle domain tag
  const toggleTag = useCallback((tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }, [])

  // Send message
  const handleSend = useCallback(async (messageText?: string) => {
    const text = (messageText ?? inputValue).trim()
    if (!text || isLoading) return

    let currentSessionId = activeSessionId

    if (!currentSessionId) {
      const newSession: Session = {
        id: generateId(),
        title: text.slice(0, 60) + (text.length > 60 ? '...' : ''),
        preview: text.slice(0, 100),
        date: new Date().toISOString(),
        messages: [],
        tags: [...selectedTags],
      }
      setSessions((prev) => [newSession, ...prev])
      currentSessionId = newSession.id
      setActiveSessionId(newSession.id)
    }

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }

    const loadingMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      isLoading: true,
    }

    const capturedSessionId = currentSessionId
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === capturedSessionId) {
          const updatedMessages = [...s.messages, userMessage, loadingMessage]
          return {
            ...s,
            messages: updatedMessages,
            preview: text.slice(0, 100),
            title: s.messages.length === 0 ? text.slice(0, 60) + (text.length > 60 ? '...' : '') : s.title,
            tags: selectedTags.length > 0 ? [...new Set([...s.tags, ...selectedTags])] : s.tags,
          }
        }
        return s
      })
    )

    setInputValue('')
    setIsLoading(true)
    setActiveAgentId(MANAGER_AGENT_ID)

    try {
      let agentMessage = text
      if (selectedTags.length > 0) {
        agentMessage += `\n\n[Focus areas: ${selectedTags.join(', ')}]`
      }

      const result = await callAIAgent(agentMessage, MANAGER_AGENT_ID, {
        session_id: capturedSessionId,
      })

      let parsedData: AdvisoryResponse | null = null
      let responseContent = ''

      if (result?.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data)
          } catch {
            // keep as string
          }
        }
        if (data && typeof data === 'object' && !Array.isArray(data)) {
          parsedData = {
            executive_summary: (data as Record<string, unknown>)?.executive_summary as string ?? '',
            investment_strategy: (data as Record<string, unknown>)?.investment_strategy as string ?? '',
            retirement_plan: (data as Record<string, unknown>)?.retirement_plan as string ?? '',
            budget_analysis: (data as Record<string, unknown>)?.budget_analysis as string ?? '',
            tax_optimization: (data as Record<string, unknown>)?.tax_optimization as string ?? '',
            cross_domain_insights: (data as Record<string, unknown>)?.cross_domain_insights as string ?? '',
            next_steps: (data as Record<string, unknown>)?.next_steps as string ?? '',
          }
        } else if (typeof data === 'string') {
          responseContent = data
        } else {
          responseContent = result?.response?.message ?? 'Advisory analysis complete.'
        }
      } else {
        const errorMsg = result?.error ?? result?.response?.message ?? 'Failed to get advisory response.'
        setSessions((prev) =>
          prev.map((s) => {
            if (s.id === capturedSessionId) {
              const msgs = s.messages.filter((m) => !m.isLoading)
              msgs.push({
                id: generateId(),
                role: 'assistant',
                content: '',
                timestamp: new Date().toISOString(),
                isError: true,
                errorMessage: errorMsg,
              })
              return { ...s, messages: msgs }
            }
            return s
          })
        )
        setIsLoading(false)
        setActiveAgentId(null)
        return
      }

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === capturedSessionId) {
            const msgs = s.messages.filter((m) => !m.isLoading)
            msgs.push({
              id: generateId(),
              role: 'assistant',
              content: responseContent,
              parsedResponse: parsedData,
              timestamp: new Date().toISOString(),
            })
            return { ...s, messages: msgs }
          }
          return s
        })
      )
    } catch (err) {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === capturedSessionId) {
            const msgs = s.messages.filter((m) => !m.isLoading)
            msgs.push({
              id: generateId(),
              role: 'assistant',
              content: '',
              timestamp: new Date().toISOString(),
              isError: true,
              errorMessage: err instanceof Error ? err.message : 'An unexpected error occurred.',
            })
            return { ...s, messages: msgs }
          }
          return s
        })
      )
    } finally {
      setIsLoading(false)
      setActiveAgentId(null)
    }
  }, [inputValue, isLoading, activeSessionId, selectedTags])

  // Retry failed message
  const handleRetry = useCallback((sessionId: string, errorMessageId: string) => {
    const session = sessions.find((s) => s.id === sessionId)
    if (!session) return
    const errorIdx = session.messages.findIndex((m) => m.id === errorMessageId)
    if (errorIdx < 0) return
    let lastUserMsg = ''
    for (let i = errorIdx - 1; i >= 0; i--) {
      if (session.messages[i]?.role === 'user') {
        lastUserMsg = session.messages[i]?.content ?? ''
        break
      }
    }
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === sessionId) {
          return { ...s, messages: s.messages.filter((m) => m.id !== errorMessageId) }
        }
        return s
      })
    )
    if (lastUserMsg) {
      handleSend(lastUserMsg)
    }
  }, [sessions, handleSend])

  // Delete session
  const deleteSession = useCallback((sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId))
    if (activeSessionId === sessionId) {
      setActiveSessionId(null)
    }
  }, [activeSessionId])

  // Continue session from history
  const continueSession = useCallback((sessionId: string) => {
    setActiveSessionId(sessionId)
    setActiveScreen('consultation')
  }, [])

  // Filtered sessions for history
  const filteredSessions = historySearch.trim().length > 0
    ? sessions.filter(
        (s) =>
          s.title.toLowerCase().includes(historySearch.toLowerCase()) ||
          s.preview.toLowerCase().includes(historySearch.toLowerCase()) ||
          (Array.isArray(s.tags) && s.tags.some((t) => t.toLowerCase().includes(historySearch.toLowerCase())))
      )
    : sessions

  // Keyboard shortcut
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <ErrorBoundary>
      <div className="min-h-screen h-screen flex bg-background text-foreground font-sans">
        {/* ====================== SIDEBAR ====================== */}
        <div className={cn('flex flex-col h-full bg-card border-r border-border/40 transition-all duration-300 flex-shrink-0', sidebarOpen ? 'w-72' : 'w-0 overflow-hidden')}>
          {/* Branding */}
          <div className="px-5 py-5 flex items-center gap-3 border-b border-border/30">
            <div className="p-2 rounded-xl bg-primary/10 flex-shrink-0">
              <FiDollarSign className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base font-serif tracking-wide truncate">WealthWise AI</h1>
              <p className="text-xs text-muted-foreground truncate">Financial Advisory</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="px-3 py-3 space-y-0.5">
            {([
              { id: 'consultation' as const, label: 'Consultation', icon: FiMessageCircle },
              { id: 'history' as const, label: 'History', icon: FiClock },
              { id: 'settings' as const, label: 'Settings', icon: FiSettings },
            ]).map((item) => {
              const NavIcon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveScreen(item.id)}
                  className={cn('w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors', activeScreen === item.id ? 'bg-primary text-primary-foreground font-medium' : 'text-foreground hover:bg-secondary')}
                >
                  <NavIcon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>

          <Separator className="mx-3 bg-border/30" />

          {/* New Session */}
          <div className="px-3 py-3">
            <Button onClick={createNewSession} variant="outline" size="sm" className="w-full justify-start gap-2 border-border/40 hover:bg-secondary">
              <FiPlus className="w-4 h-4" />
              New Consultation
            </Button>
          </div>

          {/* Session List */}
          <div className="px-3 pb-1">
            <p className="text-xs font-medium text-muted-foreground px-1 mb-1.5">Recent Sessions</p>
          </div>
          <ScrollArea className="flex-1 px-3 pb-3">
            <div className="space-y-1">
              {sessions.length === 0 ? (
                <p className="text-xs text-muted-foreground px-2 py-4 text-center">No sessions yet</p>
              ) : (
                sessions.slice(0, 20).map((session) => (
                  <button
                    key={session.id}
                    onClick={() => { setActiveSessionId(session.id); setActiveScreen('consultation') }}
                    className={cn('w-full text-left p-2.5 rounded-lg transition-colors group', activeSessionId === session.id && activeScreen === 'consultation' ? 'bg-primary/10 border border-primary/20' : 'hover:bg-secondary/60')}
                  >
                    <p className="text-xs font-medium truncate text-foreground">{session.title}</p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{session.preview || 'Empty session'}</p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <FiCalendar className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {session.date ? new Date(session.date).toLocaleDateString() : ''}
                      </span>
                      {Array.isArray(session.tags) && session.tags.length > 0 && (
                        <span className="text-xs text-muted-foreground ml-auto">{session.tags.length} tags</span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>

          {/* Agent Status */}
          <div className="p-3 border-t border-border/30">
            <AgentStatusPanel activeAgentId={activeAgentId} />
          </div>
        </div>

        {/* Sidebar toggle */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-card border border-border/40 shadow-md"
          >
            <FiMessageCircle className="w-4 h-4" />
          </button>
        )}

        {/* ====================== MAIN CONTENT ====================== */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* CONSULTATION SCREEN */}
          {activeScreen === 'consultation' && (
            <div className="flex flex-col h-full">
              {/* Top Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-border/30 bg-card/50 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
                    <FiMessageCircle className="w-4 h-4" />
                  </button>
                  <h2 className="text-lg font-bold font-serif tracking-wide">Consultation Dashboard</h2>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                    <Switch id="sample-toggle" checked={showSampleData} onCheckedChange={setShowSampleData} />
                  </div>
                  <div className="p-2 rounded-full bg-primary/10">
                    <FiUser className="w-4 h-4 text-primary" />
                  </div>
                </div>
              </div>

              {/* Domain Quick Tags */}
              <div className="flex items-center gap-2 px-6 py-3 border-b border-border/20 bg-card/30 overflow-x-auto flex-shrink-0">
                <span className="text-xs text-muted-foreground whitespace-nowrap mr-1">Focus:</span>
                {DOMAIN_TAGS.map((tag) => {
                  const TagIcon = tag.icon
                  const isSelected = selectedTags.includes(tag.label)
                  return (
                    <button
                      key={tag.label}
                      onClick={() => toggleTag(tag.label)}
                      className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 whitespace-nowrap', isSelected ? tag.color + ' shadow-sm' : 'bg-secondary/50 text-muted-foreground border-transparent hover:border-border/40')}
                    >
                      <TagIcon className="w-3 h-3" />
                      {tag.label}
                    </button>
                  )
                })}
              </div>

              {/* Chat Area */}
              <ScrollArea className="flex-1">
                <div className="px-6 py-4">
                  {activeMessages.length === 0 ? (
                    <WelcomeScreen onSelectPrompt={(text) => { setInputValue(text); setTimeout(() => handleSend(text), 50) }} />
                  ) : (
                    <div className="space-y-4 max-w-4xl mx-auto">
                      {activeMessages.map((msg) => {
                        if (msg.role === 'user') {
                          return (
                            <div key={msg.id} className="flex justify-end">
                              <div className="max-w-xl bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-3 shadow-md">
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                <p className="text-xs mt-2 opacity-70">
                                  {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                </p>
                              </div>
                            </div>
                          )
                        }

                        if (msg.isLoading) {
                          return (
                            <div key={msg.id} className="flex justify-start">
                              <div className="max-w-2xl w-full">
                                <LoadingSkeleton />
                              </div>
                            </div>
                          )
                        }

                        if (msg.isError) {
                          return (
                            <div key={msg.id} className="flex justify-start">
                              <div className="max-w-xl bg-destructive/10 border border-destructive/30 rounded-2xl rounded-bl-md px-4 py-3">
                                <div className="flex items-center gap-2 mb-1">
                                  <FiAlertCircle className="w-4 h-4 text-destructive" />
                                  <span className="text-sm font-medium text-destructive">Advisory generation failed</span>
                                </div>
                                <p className="text-xs text-muted-foreground mb-2">{msg.errorMessage ?? 'Unknown error'}</p>
                                <Button size="sm" variant="outline" onClick={() => handleRetry(activeSessionId ?? '', msg.id)} className="gap-1.5 text-xs h-7">
                                  <FiRefreshCw className="w-3 h-3" /> Retry
                                </Button>
                              </div>
                            </div>
                          )
                        }

                        return (
                          <div key={msg.id} className="flex justify-start">
                            <div className="max-w-2xl w-full">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                  <FiDollarSign className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-xs font-medium text-muted-foreground">WealthWise Advisory</span>
                                <span className="text-xs text-muted-foreground">
                                  {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                </span>
                              </div>
                              {msg.parsedResponse ? (
                                <AdvisoryResponseCard response={msg.parsedResponse} />
                              ) : (
                                <div className="bg-card rounded-2xl rounded-bl-md p-4 shadow-sm border border-border/40">
                                  {renderMarkdown(msg.content ?? '')}
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                      <div ref={chatEndRef} />
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Input Bar */}
              <div className="border-t border-border/30 bg-card/50 px-6 py-4 flex-shrink-0">
                <div className="max-w-4xl mx-auto flex items-end gap-3">
                  <div className="flex-1 relative">
                    <Textarea
                      ref={textareaRef}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Describe your client's situation..."
                      className="min-h-[48px] max-h-[160px] resize-none rounded-xl pr-4 py-3 text-sm bg-background border-border/60 focus:border-primary/60 leading-relaxed"
                      rows={1}
                    />
                  </div>
                  <Button onClick={() => handleSend()} disabled={isLoading || inputValue.trim().length === 0} className="h-12 w-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-md flex-shrink-0">
                    {isLoading ? (
                      <FiRefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <FiSend className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* HISTORY SCREEN */}
          {activeScreen === 'history' && (
            <HistoryScreen
              sessions={sessions}
              historySearch={historySearch}
              setHistorySearch={setHistorySearch}
              filteredSessions={filteredSessions}
              onContinueSession={continueSession}
              onDeleteSession={deleteSession}
            />
          )}

          {/* SETTINGS SCREEN */}
          {activeScreen === 'settings' && (
            <ScrollArea className="flex-1">
              <div className="p-8 max-w-2xl mx-auto">
                <h2 className="text-xl font-bold font-serif tracking-wide mb-6">Settings</h2>

                <div className="space-y-6">
                  {/* Profile */}
                  <Card className="shadow-md border-border/40">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-serif tracking-wide flex items-center gap-2">
                        <FiUser className="w-4 h-4" /> Profile
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <Label htmlFor="advisor-name" className="text-xs font-medium">Advisor Name</Label>
                        <Input
                          id="advisor-name"
                          value={settings.advisorName}
                          onChange={(e) => setSettings((prev) => ({ ...prev, advisorName: e.target.value }))}
                          placeholder="Enter your name"
                          className="mt-1 text-sm bg-background border-border/60"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Advisory Preferences */}
                  <Card className="shadow-md border-border/40">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-serif tracking-wide flex items-center gap-2">
                        <FiBarChart2 className="w-4 h-4" /> Advisory Preferences
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label className="text-xs font-medium">Default Risk Tolerance</Label>
                        <div className="flex gap-2 mt-2">
                          {['conservative', 'moderate', 'aggressive'].map((risk) => (
                            <button
                              key={risk}
                              onClick={() => setSettings((prev) => ({ ...prev, riskTolerance: risk }))}
                              className={cn('px-4 py-2 rounded-lg text-xs font-medium border transition-colors capitalize', settings.riskTolerance === risk ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary/50 text-foreground border-border/40 hover:bg-secondary')}
                            >
                              {risk}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-xs font-medium">Default Domain Focus</Label>
                        <div className="flex gap-2 mt-2 flex-wrap">
                          {DOMAIN_TAGS.map((tag) => {
                            const TagIcon = tag.icon
                            const isSelected = settings.defaultFocus.includes(tag.label)
                            return (
                              <button
                                key={tag.label}
                                onClick={() =>
                                  setSettings((prev) => ({
                                    ...prev,
                                    defaultFocus: isSelected
                                      ? prev.defaultFocus.filter((f) => f !== tag.label)
                                      : [...prev.defaultFocus, tag.label],
                                  }))
                                }
                                className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all', isSelected ? tag.color + ' shadow-sm' : 'bg-secondary/50 text-muted-foreground border-transparent hover:border-border/40')}
                              >
                                <TagIcon className="w-3 h-3" />
                                {tag.label}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Session Defaults */}
                  <Card className="shadow-md border-border/40">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-serif tracking-wide flex items-center gap-2">
                        <FiSettings className="w-4 h-4" /> Session Defaults
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-xs font-medium">Auto-name sessions</Label>
                          <p className="text-xs text-muted-foreground mt-0.5">Automatically name sessions from the first message</p>
                        </div>
                        <Switch
                          checked={settings.autoNaming}
                          onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, autoNaming: checked }))}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </ScrollArea>
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}
