import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

export function CarouselDemo() {
  const slides = [
    {
      title: "Global Edge Routing",
      tag: "Infrastructure",
      desc: "Route API traffic to the nearest region with automatic failover.",
      accent: "from-sky-500/12 via-card to-card",
    },
    {
      title: "Zero-Downtime Deploys",
      tag: "CI / CD",
      desc: "Atomic rollouts with instant one-click rollback to any release.",
      accent: "from-violet-500/12 via-card to-card",
    },
    {
      title: "Real-Time Telemetry",
      tag: "Observability",
      desc: "Live traces, P95 latency alerts, and structured log search.",
      accent: "from-emerald-500/12 via-card to-card",
    },
    {
      title: "Enterprise Security",
      tag: "Compliance",
      desc: "SAML SSO, SOC 2 Type II controls, and immutable audit trails.",
      accent: "from-amber-500/12 via-card to-card",
    },
  ]

  return (
    <div className="w-full max-w-md px-12">
      <Carousel opts={{ loop: true, align: "center" }}>
        <CarouselContent>
          {slides.map((slide, idx) => (
            <CarouselItem key={slide.title} className="basis-[86%]">
              <Card
                size="sm"
                className={`min-h-40 justify-between bg-gradient-to-br ${slide.accent}`}
              >
                <CardHeader>
                  <Badge
                    variant="secondary"
                    disableMotion
                    className="w-fit font-mono text-[10px]"
                  >
                    0{idx + 1} / 0{slides.length} · {slide.tag}
                  </Badge>
                  <CardTitle>{slide.title}</CardTitle>
                  <CardDescription>{slide.desc}</CardDescription>
                </CardHeader>
                <CardFooter className="text-[11px] text-muted-foreground">
                  Drag card, click arrows, or tap dots below
                </CardFooter>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
      </Carousel>
    </div>
  )
}
