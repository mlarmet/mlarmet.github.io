import { useEffect, useRef, useState } from "react";

import TextBox from "./TextBox/TextBox";
import Timeline from "./Timeline/Timeline";

import "./Experiencies.scss";
import { dataFullSize, experiences, formations } from "./ExperienciesData";

export default function Experiencies() {
	const MIN_DATA_BREAK_POINT = 750; // in px

	const [isMinScreen, setIsMinScreen] = useState<boolean>();
	const contentRef = useRef<HTMLDivElement>(null);

	const updateDate = () => setIsMinScreen(window.innerWidth < MIN_DATA_BREAK_POINT);

	const initTimeline = () => {
		const content = contentRef.current;
		if (!content || window.innerWidth < MIN_DATA_BREAK_POINT) return;

		const rootStyles = getComputedStyle(document.documentElement);
		const timelineHeight = Number.parseFloat(rootStyles.getPropertyValue("--size-timeline-height").replace("px", "")) || 0;

		content.querySelectorAll<HTMLElement>(".box-timeline").forEach((box) => {
			const textBox = box.querySelector(".text-box") as HTMLElement;
			const timelineBar = box.querySelector(".timeline .bar") as HTMLElement;
			if (textBox && timelineBar) {
				timelineBar.style.height = `${Math.max(textBox.getBoundingClientRect().height, timelineHeight)}px`;
			}
		});
	};

	const getFormation = (formation: TextBoxProps) => {
		return (
			<div data-aos="fade-left" className="formations" key={formation.title + formation.date}>
				<div></div>

				<div className="box-timeline">
					<Timeline />

					<TextBox {...formation} />
				</div>
			</div>
		);
	};

	const getExperience = (experience: TextBoxProps) => {
		return (
			<div data-aos="fade-right" className="experiences" key={experience.title + experience.date}>
				<div className="box-timeline">
					<TextBox {...experience} />

					<Timeline />
				</div>

				<div></div>
			</div>
		);
	};

	const onResize = () => updateDate();

	useEffect(() => {
		const content = contentRef.current;
		if (!content) return;

		let frame = 0;
		const scheduleTimelineUpdate = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(initTimeline);
		};

		// Measure after layout, then keep the timeline in sync with cards whose
		// height can change when fonts, images, or responsive styles finish loading.
		scheduleTimelineUpdate();
		const observer = new ResizeObserver(scheduleTimelineUpdate);
		content.querySelectorAll(".text-box").forEach((textBox) => observer.observe(textBox));

		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		};
	}, [isMinScreen]);

	useEffect(() => {
		window.addEventListener("resize", onResize);
		updateDate();

		return () => {
			window.removeEventListener("resize", onResize);
		};
	}, []);

	return (
		<section id="parcours">
			<div className="banner">
				<div id="titles">
					<h2 className="title secondary">Expériences</h2>

					{!isMinScreen ? <h2 className="title secondary">Formations</h2> : ""}
				</div>

				<div id="content" ref={contentRef}>
					{!isMinScreen ? (
						dataFullSize.map((item) => (item.position === "left" ? getFormation(item) : getExperience(item)))
					) : (
						<>
							{experiences.map(getExperience)}
							<h2 className="title secondary" style={{ margin: "5rem 0" }}>
								Formations
							</h2>
							{formations.map(getFormation)}
						</>
					)}
				</div>
			</div>
		</section>
	);
}
