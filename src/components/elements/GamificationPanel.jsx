import { useGamificationStats } from "@/hooks/useGamificationStats";
import { Tooltip } from "@/components/portal";

export function GamificationPanel({ courses = [], courseProgress = {} }) {
	const { stats, unlockedBadges, lockedBadges, levelInfo } =
		useGamificationStats(courses, courseProgress);

	const { current, next, progressToNext } = levelInfo;

	return (
		<div className='rounded-xl border border-gray-200 bg-white overflow-hidden mb-8'>
			{/* Nagłówek z poziomem i XP */}
			<div className='p-5 bg-gradient-to-r from-blue-600 to-purple-600 text-white'>
				<div className='flex items-center justify-between flex-wrap gap-4'>
					<div className='flex items-center gap-4'>
						<div className='flex flex-col items-center justify-center w-14 h-14 rounded-full bg-white/20 border-2 border-white/50'>
							<span className='text-xl font-bold leading-none'>
								{current.level}
							</span>
							<span className='text-[10px] opacity-80'>lvl</span>
						</div>
						<div>
							<p className='font-bold text-lg leading-tight'>{current.label}</p>
							<p className='text-sm opacity-80'>{stats.xp} XP łącznie</p>
						</div>
					</div>
					<div className='flex gap-5 text-center'>
						<div>
							<p className='text-2xl font-bold'>{stats.completedLessons}</p>
							<p className='text-xs opacity-80'>lekcji</p>
						</div>
						<div>
							<p className='text-2xl font-bold'>{stats.completedQuizzes}</p>
							<p className='text-xs opacity-80'>quizów</p>
						</div>
						<div>
							<p className='text-2xl font-bold'>{stats.completedCourses}</p>
							<p className='text-xs opacity-80'>kursów</p>
						</div>
					</div>
				</div>

				{/* Pasek XP */}
				{next && (
					<div className='mt-4'>
						<div className='flex justify-between text-xs opacity-80 mb-1'>
							<span>{current.label}</span>
							<span>
								{next.label} — jeszcze {next.minXP - stats.xp} XP
							</span>
						</div>
						<div className='w-full h-2 bg-white/20 rounded-full overflow-hidden'>
							<div
								className='h-full bg-white rounded-full transition-all duration-700'
								style={{ width: `${progressToNext}%` }}
							/>
						</div>
					</div>
				)}
			</div>

			{/* Odznaki */}
			<div className='p-5'>
				<p className='text-sm font-semibold text-gray-700 mb-3'>
					Odznaki{" "}
					<span className='text-gray-400 font-normal'>
						{unlockedBadges.length}/
						{unlockedBadges.length + lockedBadges.length}
					</span>
				</p>
				<div className='flex flex-wrap gap-2'>
					{unlockedBadges.map(badge => (
						<Tooltip key={badge.id} content={badge.description}>
							<div className='flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 cursor-default'>
								<span className='text-base'>{badge.icon}</span>
								<span className='text-xs font-medium text-blue-700'>
									{badge.label}
								</span>
							</div>
						</Tooltip>
					))}
					{lockedBadges.map(badge => (
						<Tooltip
							key={badge.id}
							content={`Zablokowane: ${badge.description}`}>
							<div className='flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 opacity-40 cursor-default select-none'>
								<span className='text-base grayscale'>{badge.icon}</span>
								<span className='text-xs font-medium text-gray-500'>
									{badge.label}
								</span>
							</div>
						</Tooltip>
					))}
				</div>
			</div>
		</div>
	);
}
