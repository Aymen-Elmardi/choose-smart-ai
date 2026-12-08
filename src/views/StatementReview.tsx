'use client'

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCanonical } from "@/hooks/useCanonical";
import StatementUploadCard from "@/components/statement/StatementUploadCard";
import StatementReport from "@/components/statement/StatementReport";
import {
  clearStatementResult,
  loadStatementResult,
  marketFromLocation,
  saveStatementResult,
  StatementMarket,
  StoredStatementResult,
} from "@/lib/statement/analyzeStatement";

const StatementReview = () => {
  useCanonical();
  const [market, setMarket] = useState<StatementMarket>("us");
  const [result, setResult] = useState<StoredStatementResult | null>(null);

  // A result from the homepage card arrives through sessionStorage; it also
  // keeps the report on screen after a refresh.
  useEffect(() => {
    setMarket(marketFromLocation());
    const stored = loadStatementResult();
    if (stored) setResult(stored);
  }, []);

  const reset = () => {
    clearStatementResult();
    setResult(null);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-32 pb-24">
        <div className="section-container max-w-3xl mx-auto">
          {result ? (
            <StatementReport
              analysis={result.analysis}
              email={result.email}
              market={result.market}
              onReset={reset}
            />
          ) : (
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  See how much you're overpaying
                </h1>
                <p className="text-lg text-muted-foreground">
                  Upload your latest processor statement. In about a minute you'll see your real all-in rate, how it
                  compares, and what you could save each year. Free, independent, no call needed.
                </p>
              </div>
              <StatementUploadCard
                market={market}
                placement="page"
                onResult={(analysis, email) => {
                  const next = { analysis, email, market };
                  saveStatementResult(next);
                  setResult(next);
                  window.scrollTo({ top: 0 });
                }}
              />
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default StatementReview;
