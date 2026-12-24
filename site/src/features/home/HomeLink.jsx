import { homeLinkProps } from './linkProps'

export default function HomeLink({ href, external, className = 'home-link', children, ...rest }) {
  return <a className={className} {...homeLinkProps(href, external)} {...rest}>{children}</a>
}