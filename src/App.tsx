import { useEffect, useMemo, useRef, useState } from "react";

const A = "/assets";

type Screen = "home" | "quiz" | "loading" | "result" | "ingredient" | "card" | "my";
type Product = {
  step: string;
  name: string;
  image: string;
  price: number;
  discount?: number;
  originalPrice?: number;
};
type Recipe = {
  ingredient: string;
  summary: string;
  tags: [string, string];
  image: string;
  products: Product[];
};
type SkinProfile = {
  name: string;
  description: string;
  resultImage: string;
  moisture: number;
  oil: number;
  sensitivity: number;
  levels: [string, string, string];
  primaryRecipe: Recipe;
};
type SkinType = Omit<SkinProfile, "primaryRecipe"> & { recipes: [Recipe, Recipe] };

const questions = [
  {
    title: "세안 직후 피부 상태는\n어떤가요?",
    helper: "평소 피부 상태와 가장 가까운 답을 선택해 주세요.",
    options: ["전체적으로 당기고 건조해요", "괜찮아요", "T존을 중심으로 번들거려요", "부분마다 달라요"],
  },
  {
    title: "오후가 되면 피부는\n어떻게 변하나요?",
    helper: "가장 자주 느끼는 피부 변화를 선택해 주세요.",
    options: ["건조하고 푸석해져요", "큰 변화 없이 편안해요", "전체적으로 번들거려요", "T존만 유분이 올라와요"],
  },
  {
    title: "피부 고민이 가장 크게\n느껴지는 순간은?",
    helper: "가장 신경 쓰이는 고민을 골라 주세요. 두 번째 추천 원료에 반영돼요.",
    options: ["거친 피부와 각질", "칙칙한 피부톤과 생기 부족", "예민한 피부", "모공 고민"],
  },
  {
    title: "새 화장품을 사용했을 때\n피부 반응은 어떤가요?",
    helper: "평소 경험과 가장 가까운 답을 선택해 주세요.",
    options: ["건조함이 먼저 느껴져요", "대체로 잘 맞아요", "트러블이 쉽게 생겨요", "붉거나 따가울 때가 있어요"],
  },
  {
    title: "지금 피부에 가장 필요한\n케어는 무엇인가요?",
    helper: "한 가지만 선택해 주세요.",
    options: ["깊은 보습", "편안한 진정", "산뜻한 유분 관리", "유·수분 밸런스"],
  },
];

const recipes = {
  blueChamomile: {
    ingredient: "블루 캐모마일",
    summary: "캐모마일꽃수와 7중 히알루론산으로 촘촘한 수분을 가득 채워 마르지 않는 피부로 케어",
    tags: ["#보습", "#진정"],
    image: "4f6cdbdb234816cf.png",
    products: [
      { step: "패드", name: "블루 캐모마일 히알루로닉 겔 패드 70매", image: "719016af95027480.png", price: 16900, discount: 35, originalPrice: 26000 },
      { step: "앰플", name: "블루 캐모마일 히알루로닉 앰플 50ml", image: "390b627b0d01d235.png", price: 25000 },
      { step: "크림", name: "블루 캐모마일 히알루로닉 크림 70ml", image: "e836ffbbb529ea2d.png", price: 25000 },
    ],
  },
  lemongrass: {
    ingredient: "레몬그라스",
    summary: "레몬그라스 추출물과 나이아신아마이드 5%를 함유하여 피지와 유분 밸런스 케어",
    tags: ["#피지", "#산뜻함"],
    image: "레몬 그라스.png",
    products: [
      { step: "세럼", name: "레몬그라스 나이아신아마이드 20 세럼 50ml", image: "005026000005.jpg", price: 27000 },
      { step: "크림", name: "레몬그라스 나이아신아마이드 10 크림 70ml", image: "005026000022.jpg", price: 27000 },
      { step: "마스크", name: "레몬그라스 나이아신아마이드 5 리밸런싱 마스크", image: "005026000023.jpg", price: 24000 },
    ],
  },
  carrot: {
    ingredient: "당근",
    summary: "베타카로틴 성분으로 피부에 수분을 더하고 편안하게 케어",
    tags: ["#수분", "#진정"],
    image: "brpg-bv-slide01.jpg",
    products: [
      { step: "패드", name: "캐롯 카로틴 카밍 워터 패드 60매", image: "linkG_01.png", price: 16900, discount: 35, originalPrice: 26000 },
      { step: "토너", name: "캐롯 카로틴 수딩 토너 & 미스트 세트 (300ml+150ml)", image: "005001000072.jpg", price: 28000 },
      { step: "앰플", name: "캐롯 카로틴 모이스트 이펙터 55ml", image: "005001000011.jpg", price: 27000 },
    ],
  },
  minari: {
    ingredient: "미나리",
    summary: "미나리 추출물과 판토테닉산으로 예민해진 피부를 진정하고 유수분 밸런스를 케어",
    tags: ["#트러블 케어", "#진정"],
    image: "parsley.png",
    products: [
      { step: "앰플", name: "판토테닉 워터 파슬리 앰플 50ml", image: "005042000073.jpg", price: 27000 },
      { step: "에센스", name: "판토테닉 워터 파슬리 사일런스 에센스 70ml", image: "005042000003.jpg", price: 32000 },
      { step: "스팟 케어", name: "판토테닉 워터 파슬리 스매싱 파우더", image: "008000001504.jpg", price: 16000 },
    ],
  },
  blackSugar: {
    ingredient: "블랙 슈가",
    summary: "미네랄이 풍부한 흑설탕으로 묵은 각질을 부드럽게 제거하고 피부결을 케어",
    tags: ["#각질", "#피부결"],
    image: "블랙슈가 원료 이미지.png",
    products: [
      { step: "스크럽", name: "블랙슈가 마스크 워시오프 120g", image: "008000001464.jpg", price: 15000 },
      { step: "패드", name: "블랙슈가 퍼펙트 에센셜 패드 60매", image: "005004000083.jpg", price: 26000 },
      { step: "에센스", name: "블랙슈가 퍼펙트 에센셜 더 에센스 부스터 150ml", image: "블랙슈가 대표제품 배경없.png", price: 27000 },
    ],
  },
  acorn: {
    ingredient: "도토리",
    summary: "청정 지리산 도토리 성분이 늘어진 모공과 피부결을 탄탄하고 매끈하게 케어",
    tags: ["#모공", "#탄력"],
    image: "도토리.png",
    products: [
      { step: "패드", name: "에이콘 포어 펩타이드 패드 60매", image: "008000001512.jpg", price: 26000 },
      { step: "마스크", name: "에이콘 포어 펩타이드 마스크 10매 + 2매", image: "008000001508.jpg", price: 30000 },
    ],
  },
  yuja: {
    ingredient: "유자씨",
    summary: "비타민 C를 함유한 유자 추출물로 칙칙한 피부톤을 맑고 생기 있게 케어",
    tags: ["#잡티", "#윤기"],
    image: "유자.jpeg",
    products: [
      { step: "토너", name: "유자씨 잡티 맑음 토너 200ml", image: "005013000020.jpg", price: 24000 },
      { step: "세럼", name: "유자씨 잡티 맑음 세럼 50ml", image: "005013000015.jpg", price: 27000 },
      { step: "크림", name: "유자씨 잡티 맑음 크림 70ml", image: "005013000002.jpg", price: 32000 },
    ],
  },
} satisfies Record<string, Recipe>;

const concernRecipes = [recipes.blackSugar, recipes.yuja, recipes.minari, recipes.acorn];

const skinTypes: SkinProfile[] = [
  {
    name: "수분 부족형",
    description: "수분이 쉽게 빠져나가는 피부예요.",
    resultImage: "윤광 피부의 클로즈업 뷰티 포트레이트.png",
    moisture: 30,
    oil: 55,
    sensitivity: 40,
    levels: ["낮음", "보통", "보통"],
    primaryRecipe: recipes.blueChamomile,
  },
  {
    name: "유분 과다형",
    description: "얼굴 전체적으로 유분과 번들거림이 많은 타입이에요.",
    resultImage: "여드름을 관리하는 자연스러운 피부 클로즈업.png",
    moisture: 65,
    oil: 88,
    sensitivity: 40,
    levels: ["보통", "높음", "보통"],
    primaryRecipe: recipes.lemongrass,
  },
  {
    name: "부위 복합형",
    description: "T존은 번들거리고 볼은 건조한 피부예요.",
    resultImage: "피부 결을 담은 클로즈업 초상.png",
    moisture: 40,
    oil: 70,
    sensitivity: 60,
    levels: ["낮음", "높음", "보통"],
    primaryRecipe: recipes.carrot,
  },
  {
    name: "밸런스형",
    description: "피부의 변화가 크지 않고 비교적 편안한 타입이에요.",
    resultImage: "자연스러운 피부결의 클로즈업 초상.png",
    moisture: 65,
    oil: 55,
    sensitivity: 25,
    levels: ["보통", "보통", "낮음"],
    primaryRecipe: recipes.carrot,
  },
];

const profileAnswerMappings = [
  [0, 3, 1, 2],
  [0, 3, 1, 2],
  null,
  [0, 3, 1, 2],
  [0, 2, 1, 3],
] as const;
const profileAnswerWeights = [2, 2, 0, 1, 1] as const;

function getSkinProfileIndex(answers: number[]) {
  const scores = [0, 0, 0, 0];
  profileAnswerMappings.forEach((mapping, questionIndex) => {
    const profileIndex = mapping?.[answers[questionIndex] ?? -1];
    if (profileIndex !== undefined) {
      scores[profileIndex] += profileAnswerWeights[questionIndex];
    }
  });

  const topScore = Math.max(...scores);
  const leadingProfiles = scores.reduce<number[]>((leading, score, index) => {
    if (score === topScore) leading.push(index);
    return leading;
  }, []);
  const firstAnswerProfile = profileAnswerMappings[0][answers[0] ?? 0];
  return leadingProfiles.includes(firstAnswerProfile) ? firstAnswerProfile : leadingProfiles[0];
}

const navItems = [
  ["2e63ff9ed771046f.svg", "홈"],
  ["63b24698b6906958.svg", "원료"],
  ["ccb12c689d803749.svg", "제품"],
  ["220a6b7859a56bc7.svg", "스토리"],
  ["f5c9b9eac0daf057.svg", "MY"],
];

function Header({ title, back, onBack, onAction, cartCount }: { title?: string; back?: boolean; onBack?: () => void; onAction: (name: string) => void; cartCount: number }) {
  return (
    <header className="app-header">
      <button className="icon-button" aria-label={back ? "뒤로 가기" : "메뉴 열기"} onClick={back ? onBack : () => onAction("menu")}>
        {back ? <span className="back-icon">‹</span> : <img src={`${A}/158426031966edeb.svg`} alt="" />}
      </button>
      {title ? <h1 className="header-title">{title}</h1> : <img className="logo" src={`${A}/e5b35a8e413c0146.svg`} alt="SKINFOOD" />}
      <div className="header-actions">
        <button className="icon-button" aria-label="검색" onClick={() => onAction("search")}><img src={`${A}/bc413150dac4c9f3.svg`} alt="" /></button>
        <button className="icon-button cart-button" aria-label={cartCount > 0 ? `장바구니 ${cartCount}개` : "장바구니"} onClick={() => onAction("cart")}>
          <img src={`${A}/ec03ed9d05036e16.svg`} alt="" />
          {cartCount > 0 && <span className="cart-count">{cartCount > 99 ? "99+" : cartCount}</span>}
        </button>
      </div>
    </header>
  );
}

function BottomNav({ active, go }: { active: string; go: (screen: Screen) => void }) {
  return (
    <nav className="bottom-nav" aria-label="주요 메뉴">
      {navItems.map(([icon, label]) => (
        <button key={label} className={active === label ? "active" : ""} onClick={() => label === "홈" ? go("home") : label === "MY" ? go("my") : undefined}>
          <img src={`${A}/${icon}`} alt="" /><span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

function CTA({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <button className="primary-button" onClick={onClick}><span>{children}</span><img src={`${A}/86ce19535d4a7ec5.svg`} alt="" /></button>;
}

function Shell({ children, screen, setScreen, title, back, onBack, onAction, cartCount }: { children: React.ReactNode; screen: Screen; setScreen: (s: Screen) => void; title?: string; back?: boolean; onBack?: () => void; onAction: (n: string) => void; cartCount: number }) {
  return (
    <div className="app-shell">
      <Header title={title} back={back} onBack={onBack} onAction={onAction} cartCount={cartCount} />
      <main>{children}</main>
      <BottomNav active={screen === "my" ? "MY" : "홈"} go={setScreen} />
    </div>
  );
}

function Home({ start }: { start: () => void }) {
  return (
    <section className="home-screen">
      <img className="hero-image" src={`${A}/6bce76992ac199ce.png`} alt="당근 앰플을 들고 있는 모델" />
      <div className="hero-shade" />
      <div className="hero-copy">
        <p>5가지 질문으로 알아보는 나만의 스킨 레시피</p>
        <h2>내 피부에 꼭 맞는<br />스킨푸드 레시피는?</h2>
        <CTA onClick={start}>진단 시작하기</CTA>
        <small>약 1분 소요 · 간단한 피부 설문</small>
      </div>
    </section>
  );
}

function Quiz({ step, selected, select, next, prev }: { step: number; selected?: number; select: (n: number) => void; next: () => void; prev: () => void }) {
  const q = questions[step];
  return (
    <section className="quiz-screen">
      <div className="quiz-progress"><div><span style={{ width: `${(step + 1) * 20}%` }} /></div><em>{step + 1}/5</em></div>
      <div className="q-badge">Q{step + 1}</div>
      <h2>{q.title.split("\n").map((line) => <span key={line}>{line}<br /></span>)}</h2>
      <p className="quiz-helper">{q.helper}</p>
      <div className="answers">
        {q.options.map((option, index) => (
          <button className={selected === index ? "selected" : ""} key={option} onClick={() => select(index)}>
            <span>{option}</span>{selected === index && <b>✓</b>}
          </button>
        ))}
      </div>
      <div className="quiz-actions">
        <CTA onClick={next}>{step === 4 ? "분석 시작하기" : "다음 질문"}</CTA>
        <button className="text-button" onClick={prev}>{step === 0 ? "진단 종료" : "이전 질문"}</button>
      </div>
    </section>
  );
}

function Loading({ progress }: { progress: number }) {
  return (
    <section className="loading-screen">
      <img src={`${A}/8483232ee908c7ac.png`} alt="스킨푸드 원료가 담기는 보틀" />
      <div className="loading-shade" />
      <div className="search-pill">신선한 원료를 고르는 중… <img src={`${A}/f055f8d6082cbec0.svg`} alt="" /></div>
      <div className="loading-copy">
        <strong>내 피부 레시피를 만들고 있어요</strong>
        <div className="loading-bar"><span style={{ width: `${progress}%` }} /></div>
        <em>{progress}%</em>
        <p>잠시만 기다려 주세요</p>
      </div>
    </section>
  );
}

function Result({ type, next, restart, close }: { type: SkinType; next: () => void; restart: () => void; close: () => void }) {
  return (
    <section className="result-screen">
      <button className="close-button" onClick={close}>×</button>
      <p className="screen-kicker">진단 결과</p>
      <div className="result-content">
        <img className="result-portrait" src={`${A}/${type.resultImage}`} alt={`${type.name} 피부 예시`} />
        <span className="type-badge">내 피부 타입</span>
        <h2>{type.name}</h2>
        <p>{type.description}</p>
        <div className="metrics">
          {[
            ["수분", type.moisture, type.levels[0], "#9dd0f1"],
            ["유분", type.oil, type.levels[1], "#92985d"],
            ["민감도", type.sensitivity, type.levels[2], "#f68b17"],
          ].map(([label, value, level, color]) => (
            <div className="metric" key={String(label)}><span>{label}</span><div><i style={{ width: `${value}%`, background: String(color) }} /></div><em>{level}</em></div>
          ))}
        </div>
      </div>
      <small className="notice">※ 설문 기반 참고용 가이드이며 의학적 진단이 아닙니다.</small>
      <CTA onClick={next}>나에게 맞는 원료 보기</CTA>
      <button className="text-button" onClick={restart}>다시 진단하기</button>
    </section>
  );
}

function Ingredient({ type, recipeIndex, setRecipeIndex, makeCard, close, notify, addToCart }: { type: SkinType; recipeIndex: number; setRecipeIndex: (n: number) => void; makeCard: () => void; close: () => void; notify: (s: string) => void; addToCart: (count: number, message: string) => void }) {
  const r = type.recipes[recipeIndex];
  const totalPrice = r.products.reduce((total, product) => total + product.price, 0);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (carousel) carousel.scrollLeft = carousel.clientWidth * recipeIndex;
  }, []);

  const scrollToRecipe = (index: number) => {
    setRecipeIndex(index);
    const carousel = carouselRef.current;
    if (carousel) carousel.scrollTo({ left: carousel.clientWidth * index, behavior: "smooth" });
  };

  const updateRecipeIndex = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const index = Math.round(carousel.scrollLeft / carousel.clientWidth);
    if (index !== recipeIndex) setRecipeIndex(index);
  };

  return (
    <section className="ingredient-screen">
      <button className="close-button" onClick={close}>×</button>
      <h3>내 피부를 위한 레시피 카드</h3>
      <div className="ingredient-carousel" ref={carouselRef} onScroll={updateRecipeIndex} aria-label="추천 레시피 카드">
        {type.recipes.map((recipe, index) => (
          <div className="ingredient-slide" key={index}>
            <article className="ingredient-card">
              <img src={`${A}/${recipe.image}`} alt={recipe.ingredient} />
              <h2>{recipe.ingredient}</h2>
              <p>{recipe.summary}</p>
              <strong>{type.description}</strong>
              <div>{recipe.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </article>
          </div>
        ))}
      </div>
      <div className="dots" aria-label="추천 레시피 선택">
        {type.recipes.map((_, index) => <button aria-label={`${index + 1}번 레시피`} className={recipeIndex === index ? "active" : ""} onClick={() => scrollToRecipe(index)} key={index} />)}
      </div>
      <p className="recommend-label">추천 제품</p>
      <h3>나를 위한 3단계 루틴</h3>
      <div className="product-list">
        {r.products.map((product, index) => (
          <article className="product-card" key={product.name}>
            <small>STEP {index + 1} {product.step}</small>
            <img src={`${A}/${product.image}`} alt={product.name} />
            <div>
              <strong>{product.name}</strong>
              <div className="product-price">
                {product.discount && <em>{product.discount}%</em>}
                <b>{product.price.toLocaleString("ko-KR")}원</b>
                {product.originalPrice && <del>{product.originalPrice.toLocaleString("ko-KR")}원</del>}
              </div>
              <div className="product-actions"><button onClick={() => notify("제품 상세 정보를 확인했어요.")}>상세 보기</button><button onClick={() => addToCart(1, "장바구니에 담았어요.")}>장바구니</button></div>
            </div>
          </article>
        ))}
      </div>
      <button className="outline-button" onClick={() => addToCart(r.products.length, "3단계 루틴을 장바구니에 담았어요.")}>
        <span>루틴 전체 담기</span><strong>{totalPrice.toLocaleString("ko-KR")}원</strong>
      </button>
      <CTA onClick={makeCard}>내 스킨 레시피 카드 만들기</CTA>
    </section>
  );
}

function RecipeCard({ type, recipeIndex }: { type: SkinType; recipeIndex: number }) {
  const r = type.recipes[recipeIndex];
  return (
    <article className="recipe-card">
      <header><b>SKINFOOD</b><span>SKIN RECIPE CARD</span></header>
      <div className="recipe-intro">
        <img src={`${A}/${r.image}`} alt={r.ingredient} />
        <div><h2>{type.name}</h2><p>{type.description.replace("예요.", " 피부")}</p><b>추천 원료</b><strong>{r.ingredient}</strong></div>
      </div>
      <p className="product-heading">추천 제품 {r.products.length}종 · {r.products.map((product) => product.step).join(" / ")}</p>
      <div className="recipe-products">
        {r.products.map((product) => <div key={product.name}><img src={`${A}/${product.image}`} alt={product.name} /><span>{product.name}</span></div>)}
      </div>
      <p className={`recipe-message${r.ingredient === "블랙 슈가" ? " recipe-message-black-sugar" : ""}${r.ingredient === "레몬그라스" ? " recipe-message-lemongrass" : ""}`}>{r.ingredient}로 피부 고민에 맞춘<br />스킨케어 루틴</p>
    </article>
  );
}

function CardScreen({ type, recipeIndex, setRecipeIndex, share, save, restart, close }: { type: SkinType; recipeIndex: number; setRecipeIndex: (index: number) => void; share: () => void; save: () => void; restart: () => void; close: () => void }) {
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (carousel) carousel.scrollLeft = carousel.clientWidth * recipeIndex;
  }, []);

  const scrollToRecipe = (index: number) => {
    const carousel = carouselRef.current;
    if (carousel) carousel.scrollTo({ left: carousel.clientWidth * index, behavior: "smooth" });
  };

  const updateRecipeIndex = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const index = Math.round(carousel.scrollLeft / carousel.clientWidth);
    if (index !== recipeIndex) setRecipeIndex(index);
  };

  return (
    <section className="card-screen">
      <button className="close-button" onClick={close}>×</button>
      <h2>내 스킨 레시피 카드가 완성됐어요</h2>
      <div className="recipe-carousel" ref={carouselRef} onScroll={updateRecipeIndex} aria-label="레시피 카드 슬라이드">
        {type.recipes.map((_, index) => (
          <div className="recipe-slide" key={index}>
            <RecipeCard type={type} recipeIndex={index} />
          </div>
        ))}
      </div>
      <div className="card-tools">
        <div className="dots" aria-label="레시피 카드 선택">
          {type.recipes.map((_, index) => (
            <button type="button" key={index} className={recipeIndex === index ? "active" : ""} aria-label={`${index + 1}번 카드`} aria-current={recipeIndex === index ? "true" : undefined} onClick={() => scrollToRecipe(index)} />
          ))}
        </div>
        <button onClick={share} aria-label="공유 및 저장"><img src={`${A}/385fe20cc45c8f37.svg`} alt="" /></button>
      </div>
      <CTA onClick={save}>레시피 저장하기</CTA>
      <button className="text-button" onClick={restart}>다시 진단하기</button>
    </section>
  );
}

function MyPage({ type, goCard, goToIntro }: { type: SkinType; goCard: (recipeIndex: number) => void; goToIntro: () => void }) {
  return (
    <section className="my-screen">
      <h2><span>지연</span>님의<br />스킨푸드 레시피</h2>
      <div className="saved-list">
        <button onClick={() => goCard(0)}><img src={`${A}/${type.recipes[0].image}`} alt="" /><span><b>{type.name} - {type.recipes[0].ingredient}</b><small>2026.12.03</small></span><em>›</em></button>
        <button onClick={() => goCard(1)}><img src={`${A}/${type.recipes[1].image}`} alt="" /><span><b>{type.name} - {type.recipes[1].ingredient}</b><small>2026.02.21</small></span><em>›</em></button>
      </div>
      <p className="storage-note">진단 레시피는 생성일로부터 최대 1년간 보관됩니다.</p>
      <button className="my-banner" onClick={goToIntro}><span><b>내 피부에 꼭 맞는 스킨푸드 레시피는?</b><small>나만의 스킨 레시피 진단 받으러 가기</small></span></button>
      <footer className="company">
        <div>고객센터 <span className="company-chevron" aria-hidden="true" /></div>
        <img src={`${A}/8b24c4abf697275e.svg`} alt="SKINFOOD" />
        <p>(주)스킨푸드</p>
        <p>대표이사 천주혁<br />주소 : 서울특별시 언주로 541, 4층 스킨푸드<br />사업자등록번호 : 제2023-서울강남-06725호<br />개인정보책임자 : 이세희<br />제휴문의 webmaster@skinfood.com<br />마케팅제휴문의 sf_mkt@theskinfood.com<br />국내영업 문의 byeongwoo@theskinfood.com<br />해외영업 문의 overseas@theskinfood.com</p>
        <div className="social"><img src={`${A}/e954c561b8a20df0.svg`} alt="인스타그램" /><img src={`${A}/49299db168695daa.svg`} alt="페이스북" /><img src={`${A}/3565c2c07d73960f.svg`} alt="유튜브" /></div>
      </footer>
    </section>
  );
}

function ShareSheet({ close, notify }: { close: () => void; notify: (s: string) => void }) {
  const contacts = [
    { image: "c4cb999f21e9b01e.png", name: "엄마" },
    { image: "4f6d538a344ab1e5.png", name: "태희언니" },
    { image: "dfdd47822ef2e21c.svg", name: "지원", initial: "지" },
    { image: "cad17d59fc79aacf.png", name: "나희" },
  ];
  const apps = [
    ["cfc910988c1d7f50.png", "AirDrop"],
    ["65af1dc895c44af8.svg", "메시지"],
    ["bc4befbdbc5ec71c.svg", "메모"],
    ["3284cc6b6bfa821c.svg", "미리 알림"],
  ];
  const quickActions = [
    { label: "복사", icon: "copy" },
    { label: "새로운 빠른 메모", icon: "note" },
    { label: "파일에 저장", icon: "folder" },
    { label: "더보기", icon: "more" },
  ];
  const saveOptions = [
    { label: "이미지 저장하기", icon: "download" },
    { label: "배경화면 지정", icon: "phone" },
    { label: "프린트", icon: "print" },
  ];
  return (
    <div className="share-overlay" role="dialog" aria-modal="true" aria-label="공유하기">
      <button className="share-backdrop" onClick={close} aria-label="닫기" />
      <section className="share-sheet">
        <i className="sheet-handle" /><button className="share-close" onClick={close}>×</button><h2>공유하기</h2>
        <div className="contacts">
          {contacts.map(({ image, name, initial }) => (
            <button onClick={() => notify("공유 대상을 선택했어요.")} key={image}>
              <span className="contact-avatar">
                <img src={`${A}/${image}`} alt="" />
                {initial && <span className="contact-initial">{initial}</span>}
                <span className="contact-kakao"><img src={`${A}/6f43d22d089e2bcc.png`} alt="" /></span>
              </span>
              <span>{name}</span>
            </button>
          ))}
        </div>
        <div className="share-apps">{apps.map(([image, label]) => <button onClick={() => notify(`${label} 공유를 선택했어요.`)} key={label}><img className={label === "AirDrop" ? "share-app-icon-airdrop" : "share-app-icon-scaled"} src={`${A}/${image}`} alt="" /><span>{label}</span></button>)}</div>
        <div className="quick-actions">
          {quickActions.map(({ label, icon }) => (
            <button onClick={() => notify(`${label}를 선택했어요.`)} key={label}>
              <span className="quick-action-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {icon === "copy" && <><rect x="9" y="4" width="11" height="14" rx="1.5" /><path d="M7 7H6a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 6 20h8a1.5 1.5 0 0 0 1.5-1.5V17" /></>}
                  {icon === "note" && <><path d="M5 4.5h10a1.5 1.5 0 0 1 1.5 1.5v2" /><path d="M5 4.5A1.5 1.5 0 0 0 3.5 6v13A1.5 1.5 0 0 0 5 20.5h9" /><path d="m13 16 6.8-6.8 2 2L15 18h-2z" /></>}
                  {icon === "folder" && <path d="M3 6.5h7l2 2H21v10H3z" />}
                  {icon === "more" && <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>}
                </svg>
              </span>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className="save-options">
          {saveOptions.map(({ label, icon }) => (
            <button onClick={() => notify(`${label}를 선택했어요.`)} key={label}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {icon === "download" && <><path d="M12 3v11m-4-4 4 4 4-4" /><path d="M5 16v4h14v-4" /></>}
                {icon === "phone" && <><rect x="6" y="2.5" width="12" height="19" rx="1.5" /><path d="M10 18.5h4" /></>}
                {icon === "print" && <><path d="M7 8V3h10v5M7 17H4V9h16v8h-3" /><path d="M7 14h10v7H7zM17 11h1" /></>}
              </svg>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [progress, setProgress] = useState(0);
  const [recipeIndex, setRecipeIndex] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState("");
  const type = useMemo(() => {
    const { primaryRecipe, ...profile } = skinTypes[getSkinProfileIndex(answers)];
    const selectedConcernRecipe = concernRecipes[answers[2] ?? 0];
    const recipes: [Recipe, Recipe] = [primaryRecipe, selectedConcernRecipe];
    return { ...profile, recipes };
  }, [answers]);

  useEffect(() => {
    if (screen !== "loading") return;
    setProgress(0);
    const id = window.setInterval(() => setProgress((p) => Math.min(100, p + 2)), 45);
    return () => window.clearInterval(id);
  }, [screen]);
  useEffect(() => {
    if (screen === "loading" && progress === 100) {
      const id = window.setTimeout(() => setScreen("result"), 350);
      return () => window.clearTimeout(id);
    }
  }, [progress, screen]);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const restart = () => { setAnswers([]); setQuizStep(0); setRecipeIndex(0); setScreen("quiz"); };
  const goToIntro = () => { setAnswers([]); setQuizStep(0); setRecipeIndex(0); setScreen("home"); };
  const notify = (message: string) => setToast(message);
  const addToCart = (count: number, message: string) => { setCartCount((current) => current + count); notify(message); };
  const action = (name: string) => notify(name === "cart" ? "장바구니를 확인했어요." : name === "search" ? "검색 버튼을 선택했어요." : "메뉴 버튼을 선택했어요.");
  const nextQuestion = () => {
    if (answers[quizStep] === undefined) return notify("답변을 선택해 주세요.");
    if (quizStep < 4) setQuizStep((n) => n + 1);
    else setScreen("loading");
  };
  const previous = () => {
    if (quizStep > 0) setQuizStep((n) => n - 1);
    else setScreen("home");
  };

  let content: React.ReactNode;
  let title: string | undefined;
  let back = false;
  let onBack: (() => void) | undefined;
  if (screen === "home") content = <Home start={restart} />;
  else if (screen === "quiz") content = <Quiz step={quizStep} selected={answers[quizStep]} select={(n) => setAnswers((a) => { const next = [...a]; next[quizStep] = n; return next; })} next={nextQuestion} prev={previous} />;
  else if (screen === "loading") content = <Loading progress={progress} />;
  else if (screen === "result") content = <Result type={type} next={() => setScreen("ingredient")} restart={restart} close={goToIntro} />;
  else if (screen === "ingredient") content = <Ingredient type={type} recipeIndex={recipeIndex} setRecipeIndex={setRecipeIndex} makeCard={() => setScreen("card")} close={goToIntro} notify={notify} addToCart={addToCart} />;
  else if (screen === "card") content = <CardScreen type={type} recipeIndex={recipeIndex} setRecipeIndex={setRecipeIndex} share={() => setShareOpen(true)} save={() => { setScreen("my"); notify("레시피를 저장했어요."); }} restart={restart} close={goToIntro} />;
  else {
    title = "스킨 레시피";
    back = true;
    onBack = () => setScreen("home");
    content = <MyPage type={type} goCard={(index) => { setRecipeIndex(index); setScreen("card"); }} goToIntro={goToIntro} />;
  }

  return (
    <>
      <Shell screen={screen} setScreen={setScreen} title={title} back={back} onBack={onBack} onAction={action} cartCount={cartCount}>{content}</Shell>
      {shareOpen && <ShareSheet close={() => setShareOpen(false)} notify={notify} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
