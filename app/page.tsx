"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle2, Settings, BarChart3, Link2 } from "lucide-react"

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("settings")
  const [isConnected, setIsConnected] = useState(false)
  const [credentials, setCredentials] = useState({
    difyApiKey: "",
    lineAccessToken: "",
    lineSecretKey: "",
  })
  const [saving, setSaving] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setCredentials((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    // API呼び出しシミュレーション
    setTimeout(() => {
      setIsConnected(true)
      setSaving(false)
    }, 1000)
  }

  const handleTest = async () => {
    // 接続テストシミュレーション
    console.log("接続テスト中...")
  }

  const isFormValid =
    credentials.difyApiKey.trim() && credentials.lineAccessToken.trim() && credentials.lineSecretKey.trim()

  return (
    <div className="min-h-screen bg-background">
      {/* ヘッダー */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Link2 className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Dify LINE Chat</h1>
                <p className="text-sm text-muted-foreground">チャットボット統合管理</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isConnected ? (
                <div className="flex items-center gap-2 rounded-lg bg-green-500/10 px-4 py-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <span className="text-sm font-medium text-green-600">接続中</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-4 py-2">
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                  <span className="text-sm font-medium text-amber-600">未接続</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-muted">
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">設定</span>
            </TabsTrigger>
            <TabsTrigger value="status" className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">ステータス</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">統計</span>
            </TabsTrigger>
          </TabsList>

          {/* 設定タブ */}
          <TabsContent value="settings" className="space-y-6">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle>API認証情報</CardTitle>
                <CardDescription>DifyとLINE公式アカウントの認証情報を入力してください</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Dify API キー */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Dify API キー</label>
                  <Input
                    type="password"
                    placeholder="dify_api_key_..."
                    value={credentials.difyApiKey}
                    onChange={(e) => handleInputChange("difyApiKey", e.target.value)}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">Difyダッシュボードから取得できます</p>
                </div>

                {/* LINE アクセストークン */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">LINE アクセストークン</label>
                  <Input
                    type="password"
                    placeholder="line_access_token_..."
                    value={credentials.lineAccessToken}
                    onChange={(e) => handleInputChange("lineAccessToken", e.target.value)}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">LINE Developers Console から取得できます</p>
                </div>

                {/* LINE シークレットキー */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">LINE シークレットキー</label>
                  <Input
                    type="password"
                    placeholder="line_secret_key_..."
                    value={credentials.lineSecretKey}
                    onChange={(e) => handleInputChange("lineSecretKey", e.target.value)}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">LINE Developers Console から取得できます</p>
                </div>

                {/* ボタン */}
                <div className="flex gap-3 pt-4">
                  <Button onClick={handleTest} variant="outline" disabled={!isFormValid || saving}>
                    接続テスト
                  </Button>
                  <Button onClick={handleSave} disabled={!isFormValid || saving}>
                    {saving ? "保存中..." : "認証情報を保存"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ステータスタブ */}
          <TabsContent value="status" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              {/* Difyステータス */}
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Dify</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      {isConnected ? (
                        <div className="h-3 w-3 rounded-full bg-green-500" />
                      ) : (
                        <div className="h-3 w-3 rounded-full bg-gray-400" />
                      )}
                      <span className="text-sm font-medium">{isConnected ? "接続済み" : "未接続"}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Workflow ID: dify_flow_123</p>
                  </div>
                </CardContent>
              </Card>

              {/* LINE ステータス */}
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">LINE</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      {isConnected ? (
                        <div className="h-3 w-3 rounded-full bg-green-500" />
                      ) : (
                        <div className="h-3 w-3 rounded-full bg-gray-400" />
                      )}
                      <span className="text-sm font-medium">{isConnected ? "接続済み" : "未接続"}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Bot ID: @chatbot_id</p>
                  </div>
                </CardContent>
              </Card>

              {/* 全体ステータス */}
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">統合</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      {isConnected ? (
                        <div className="h-3 w-3 rounded-full bg-green-500" />
                      ) : (
                        <div className="h-3 w-3 rounded-full bg-gray-400" />
                      )}
                      <span className="text-sm font-medium">{isConnected ? "アクティブ" : "インアクティブ"}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Last sync: 2分前</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 最近のアクティビティ */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle>最近のアクティビティ</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      time: "1分前",
                      event: "ユーザーメッセージ受信",
                      status: "success",
                    },
                    {
                      time: "5分前",
                      event: "Difyレスポンス送信",
                      status: "success",
                    },
                    {
                      time: "12分前",
                      event: "システム同期",
                      status: "success",
                    },
                  ].map((activity, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between border-b border-border pb-3 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">{activity.event}</p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                      <Badge variant="outline" className="bg-green-500/10 text-green-600">
                        成功
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 統計タブ */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* メッセージ数 */}
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle>今日のメッセージ</CardTitle>
                  <CardDescription>受信と送信</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-bold text-foreground">128</span>
                      <span className="text-sm text-green-600">+12%</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">受信</span>
                        <span className="font-medium">72</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">送信</span>
                        <span className="font-medium">56</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* アクティブユーザー */}
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle>アクティブユーザー</CardTitle>
                  <CardDescription>過去24時間</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-bold text-foreground">45</span>
                      <span className="text-sm text-green-600">+8%</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">新規</span>
                        <span className="font-medium">12</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">リターン</span>
                        <span className="font-medium">33</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 平均応答時間 */}
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle>平均応答時間</CardTitle>
                  <CardDescription>Difyの処理時間</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-bold text-foreground">1.2s</span>
                      <span className="text-sm text-green-600">-5%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted">
                      <div className="h-full w-3/4 rounded-full bg-primary" />
                    </div>
                    <p className="text-xs text-muted-foreground">目標: 1.5s以下</p>
                  </div>
                </CardContent>
              </Card>

              {/* エラー率 */}
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle>エラー率</CardTitle>
                  <CardDescription>過去24時間</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-bold text-foreground">0.8%</span>
                      <span className="text-sm text-green-600">-2%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted">
                      <div className="h-full rounded-full bg-green-500" style={{ width: "99.2%" }} />
                    </div>
                    <p className="text-xs text-muted-foreground">稼働率: 99.2%</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
