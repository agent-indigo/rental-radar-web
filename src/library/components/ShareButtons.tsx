'use client'
import {
  FunctionComponent,
  ReactElement
} from 'react'
import {
  BlueskyIcon,
  BlueskyShareButton,
  EmailIcon,
  EmailShareButton,
  FacebookIcon,
  FacebookMessengerIcon,
  FacebookMessengerShareButton,
  FacebookShareButton,
  ThreadsIcon,
  ThreadsShareButton,
  WhatsappIcon,
  WhatsappShareButton,
  XIcon,
  XShareButton
} from 'react-share'
import ComponentListing from '@/types/ComponentListing'
const ShareButtons: FunctionComponent<ComponentListing> = ({listing}): ReactElement => {
  const {
    id,
    title,
    type
  } = listing
  const hashtags: string = `${type.replace(
    /\s/g,
    ''
  )}ForRent`
  const url: string = `${process.env.NEXT_PUBLIC_DOMAIN}/listings/${id}`
  return (
    <>
      <BlueskyShareButton
        url={url}
        separator=':: '
      >
        <BlueskyIcon size={40}/>
      </BlueskyShareButton>
      <XShareButton
        url={url}
        hashtags={[hashtags]}
      >
        <XIcon size={40}/>
      </XShareButton>
      <ThreadsShareButton url={url}>
        <ThreadsIcon size={40}/>
      </ThreadsShareButton>
      <FacebookShareButton
        url={url}
        title={title}
        hashtag={hashtags}
      >
        <FacebookIcon size={40}/>
      </FacebookShareButton>
      <FacebookMessengerShareButton
        url={url}
        title={title}
        appId={process.env.NEXT_PUBLIC_FACEBOOK_MESSENGER_APP_ID ?? ''}
      >
        <FacebookMessengerIcon size={40}/>
      </FacebookMessengerShareButton>
      <WhatsappShareButton
        url={url}
        separator=':: '
      >
        <WhatsappIcon size={40}/>
      </WhatsappShareButton>
      <EmailShareButton
        url={url}
        subject={`${title} for rent`}
        body={`I thought this ${type} might meet your needs:\n${title}\n${url}`}
      >
        <EmailIcon size={40}/>
      </EmailShareButton>
    </>
  )
}
export default ShareButtons