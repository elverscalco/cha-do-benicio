import * as React from 'react'
const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({className='',...props},ref)=><div ref={ref} className={['spfc-ui-card',className].join(' ')} {...props}/>)
Card.displayName='Card'
const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({className='',...props},ref)=><div ref={ref} className={['spfc-ui-card-header',className].join(' ')} {...props}/>)
CardHeader.displayName='CardHeader'
const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({className='',...props},ref)=><div ref={ref} className={['spfc-ui-card-content',className].join(' ')} {...props}/>)
CardContent.displayName='CardContent'
const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({className='',...props},ref)=><div ref={ref} className={['spfc-ui-card-footer',className].join(' ')} {...props}/>)
CardFooter.displayName='CardFooter'
export {Card,CardHeader,CardContent,CardFooter}
