"""Manim acceptance scene — a small piece of ZK-flavoured mathematics.

Rendered independently of Node:

    npm run manim:preview   # 480p30, fast iteration
    npm run manim:test      # 1080p30, the acceptance render

Output: manim/media/videos/test_math/1080p30/ZKProofTest.mp4
"""

from manim import (
    DOWN,
    DR,
    RIGHT,
    UP,
    Axes,
    Create,
    DashedLine,
    DecimalNumber,
    Dot,
    FadeIn,
    FadeOut,
    MathTex,
    Scene,
    Text,
    ValueTracker,
    VGroup,
    Write,
    always_redraw,
    smooth,
)

BG = "#04060B"
INK = "#EAF0FA"
DIM = "#9AA7BC"
CYAN = "#3DE1FF"
VIOLET = "#8F7BFF"
AMBER = "#FFC46B"


def f(x: float) -> float:
    """Cubic with a double root at x=1 and a single root at x=-2."""
    return x**3 - 3 * x + 2


class ZKProofTest(Scene):
    """Draw a cubic, mark its hidden root, then evaluate at a challenge point."""

    def construct(self) -> None:
        self.camera.background_color = BG

        title = Text(
            "ZERO-KNOWLEDGE, IN ONE CURVE",
            font="Segoe UI",
            weight="BOLD",
            font_size=30,
            color=INK,
        ).to_edge(UP, buff=0.5)

        formula = MathTex("f(x) = x^3 - 3x + 2", color=CYAN).scale(0.85)
        formula.next_to(title, DOWN, buff=0.25)

        axes = Axes(
            x_range=[-2.4, 2.4, 1],
            y_range=[-3, 6, 2],
            x_length=8.6,
            y_length=4.8,
            tips=False,
            axis_config={"color": DIM, "stroke_width": 2},
        ).shift(DOWN * 0.55)

        curve = axes.plot(lambda x: f(x), x_range=[-2.06, 1.86], color=CYAN, stroke_width=4)

        root_dot = Dot(axes.c2p(1, 0), radius=0.09, color=VIOLET)
        root_label = MathTex("f(1)=0", color=VIOLET).scale(0.7)
        root_label.next_to(root_dot, UP, buff=0.35)

        challenge = ValueTracker(0.35)

        moving_dot = always_redraw(
            lambda: Dot(
                axes.c2p(challenge.get_value(), f(challenge.get_value())),
                radius=0.075,
                color=AMBER,
            )
        )

        guide = always_redraw(
            lambda: DashedLine(
                axes.c2p(challenge.get_value(), 0),
                axes.c2p(challenge.get_value(), f(challenge.get_value())),
                color=AMBER,
                stroke_width=1.5,
                dash_length=0.08,
            )
        )

        reading = always_redraw(
            lambda: VGroup(
                MathTex("s =", color=DIM).scale(0.55),
                DecimalNumber(challenge.get_value(), num_decimal_places=2, color=INK).scale(0.55),
                MathTex("\\;f(s) =", color=DIM).scale(0.55),
                DecimalNumber(f(challenge.get_value()), num_decimal_places=3, color=AMBER).scale(0.55),
            )
            .arrange(RIGHT, buff=0.12)
            .to_corner(DR, buff=0.6)
        )

        verdict = Text(
            "the verifier learns f(s) — never the root",
            font="Segoe UI",
            font_size=22,
            color=DIM,
        ).to_edge(DOWN, buff=0.45)

        self.play(FadeIn(title, shift=UP * 0.2), Write(formula), run_time=1.2)
        self.play(Create(axes), run_time=1.1)
        self.play(Create(curve), run_time=1.8)
        self.play(FadeIn(root_dot, scale=0.5), Write(root_label), run_time=0.8)
        self.play(FadeIn(moving_dot), FadeIn(guide), FadeIn(reading), run_time=0.6)
        self.play(challenge.animate.set_value(1.55), run_time=1.8, rate_func=smooth)
        self.play(challenge.animate.set_value(0.75), run_time=1.2, rate_func=smooth)
        self.play(FadeIn(verdict, shift=UP * 0.15), run_time=0.8)
        self.wait(0.8)
        self.play(FadeOut(verdict), run_time=0.4)


if __name__ == "__main__":
    from manim import config, tempconfig

    with tempconfig({"quality": "high_quality", "frame_rate": 30, "media_dir": "manim/media"}):
        ZKProofTest().render()
