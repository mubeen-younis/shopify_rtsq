import {
	Card,
	Layout,
	SkeletonBodyText,
	SkeletonDisplayText,
	SkeletonPage,
	TextContainer,
} from '@shopify/polaris'

const PageSkeleton = ({ children, small = false }) => (
	<SkeletonPage primaryAction secondaryActions={2}>
		{children ?? null}
		<Layout>
			<Layout.Section>
				<Card sectioned>
					<SkeletonBodyText />
				</Card>
				<Card sectioned>
					<TextContainer>
						<SkeletonDisplayText size='small' />
						<SkeletonBodyText />
					</TextContainer>
				</Card>
				<Card sectioned>
					<TextContainer>
						<SkeletonDisplayText size='small' />
						<SkeletonBodyText />
					</TextContainer>
				</Card>
			</Layout.Section>
			{!small && (
				<Layout.Section secondary>
					<Card>
						<Card.Section>
							<TextContainer>
								<SkeletonDisplayText size='small' />
								<SkeletonBodyText lines={2} />
							</TextContainer>
						</Card.Section>
						<Card.Section>
							<SkeletonBodyText lines={1} />
						</Card.Section>
					</Card>
				</Layout.Section>
			)}
		</Layout>
	</SkeletonPage>
)

export default PageSkeleton
