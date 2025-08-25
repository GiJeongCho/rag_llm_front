import { useState, useEffect } from "react";
import { Link } from "react-router";
import type { Route } from "../+types/Home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "CoreIQ - PPS-RAG Frontend" },
    { name: "description", content: "CoreIQ 스타일 가이드 적용" },
  ];
}

type CSSVariablesProps = { onBack?: () => void };

const CSSVariables = ({ onBack }: CSSVariablesProps) => {
  const [showCssVars, setShowCssVars] = useState(false);
  const [cssVars, setCssVars] = useState<Array<{ name: string; value: string }>>([]);
  const [debugInfo, setDebugInfo] = useState<string>("");

  // globals.css에서 정의한 주요 변수들 (통일된 --color-* 형태)
  const hardcodedVars = [
    { name: "--color-primary", value: "#0056ca" },
    { name: "--color-secondary", value: "#e60a50" },
    { name: "--color-accent", value: "#6b0eed" },
    { name: "--color-background", value: "#ffffff" },
    { name: "--color-foreground", value: "#000000" },
    { name: "--color-muted", value: "#f8f9fa" },
    { name: "--color-border", value: "#dee2e6" },
    { name: "--gradient-main", value: "linear-gradient(130deg, #e60a50 0%, #da4ee6 25%, #7816e0 54%, #105ada 75%, #03439a 100%)" },
    { name: "--gradient-brand", value: "linear-gradient(90deg, #0056ca 0%, #e60a50 85%)" },
    { name: "--font-sans", value: '"Pretendard", -apple-system, BlinkMacSystemFont, system-ui, sans-serif' },
    { name: "--radius", value: "0.5rem" },
    { name: "--animate-duration", value: "200ms" },
  ];

  useEffect(() => {
    if (typeof window === "undefined" || !showCssVars) return;
    
    const root = document.documentElement;
    const styles = getComputedStyle(root);
    const vars: Array<{ name: string; value: string }> = [];
    
    let totalProps = 0;
    let customProps = 0;

    for (let i = 0; i < styles.length; i++) {
      totalProps++;
      const prop = styles[i];
      if (prop.startsWith("--")) {
        customProps++;
        const value = styles.getPropertyValue(prop).trim();
        vars.push({ name: prop, value });
      }
    }

    vars.sort((a, b) => a.name.localeCompare(b.name));
    setCssVars(vars);
    setDebugInfo(`총 CSS 속성: ${totalProps}, 커스텀 속성: ${customProps}`);
  }, [showCssVars]);

  return (
    <div className="container mx-auto py-12">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-gradient-brand mb-4">
          CoreIQ
        </h1>
        <p className="text-xl korean text-gray-600">
          스타일 가이드가 적용된 PPS-RAG 프론트엔드
        </p>
      </div>
      
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {/* 컬러 카드들 */}
        <div className="card">
          <div className="bg-brand-primary h-20 rounded-lg mb-4"></div>
          <h3 className="text-lg font-semibold">Main</h3>
          <p className="text-gray-600">#0056ca</p>
        </div>
        
        <div className="card">
          <div className="bg-brand-secondary h-20 rounded-lg mb-4"></div>
          <h3 className="text-lg font-semibold">Sub1</h3>
          <p className="text-gray-600">#e60a50</p>
        </div>
         
        <div className="card">
          <div className="bg-brand-accent h-20 rounded-lg mb-4"></div>
          <h3 className="text-lg font-semibold">Sub2</h3>
          <p className="text-gray-600">#6b0eed</p>
        </div>
      </div>
      
      <div className="mt-12 flex-center gap-4">
        <button className="btn-primary">Primary Button</button>
        <button className="btn-secondary">Secondary Button</button>
        <button 
          onClick={() => onBack?.()}
          className="bg-gray-200 text-gray-900 px-6 py-3 rounded-md hover:bg-gray-300 transition-colors font-medium"
        >
         뒤로가기
        </button>
        <button 
          onClick={() => setShowCssVars(!showCssVars)}
          className="bg-gray-600 text-white px-6 py-3 rounded-md hover:bg-gray-700 transition-colors font-medium"
        >
          {showCssVars ? 'CSS 변수 숨기기' : 'CSS 변수 보기'}
        </button>
      </div>
      
      <div className="mt-8">
        <div className="bg-gradient-brand h-32 rounded-xl"></div>
      </div>

      {/* CSS 변수 표시 섹션 (토글) */}
      {showCssVars && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-4">전역 CSS 변수</h2>
          
          {/* 디버깅 정보 */}
          <div className="mb-4 text-sm text-gray-600">
            {debugInfo}
          </div>

          {/* 감지된 CSS 변수 */}
          {cssVars.length > 0 ? (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-2">감지된 변수</h3>
              <pre className="text-sm whitespace-pre-wrap break-words overflow-x-auto p-4 border rounded-md">
                {cssVars.map((v) => `${v.name}: ${v.value}`).join("\n")}
              </pre>
            </div>
          ) : (
            <div className="mb-8 p-4 bg-yellow-100 border border-yellow-400 rounded-md">
              <p className="text-sm text-yellow-800">브라우저에서 CSS 변수를 감지하지 못했습니다.</p>
            </div>
          )}

          {/* 하드코딩된 주요 변수들 */}
          <div>
            <h3 className="text-lg font-semibold mb-2">정의된 주요 변수 (globals.css)</h3>
            <pre className="text-sm whitespace-pre-wrap break-words overflow-x-auto p-4 border rounded-md">
              {hardcodedVars.map((v) => `${v.name}: ${v.value}`).join("\n")}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default CSSVariables;