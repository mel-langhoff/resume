class ContactsController < ApplicationController

  REASONS = [
    "Employment Opportunity",
    "Technical Project",
    "Art Commission",
    "Creative Collaboration",
    "Website Feedback",
    "Just Saying Hello",
    "Other"
  ].freeze

  def index
    @fields = {}
  end

  def create
    @fields = contact_params.to_h.symbolize_keys

    # Basic spam protection
    if @fields[:website].present?
      return head :unprocessable_entity
    end

    # Validate required fields
    unless valid_contact?
      @error = "Please complete all fields with a valid email address."

      return render :index, status: :unprocessable_entity
    end

    # Prevent rapid repeat submissions
    if session[:last_contact_at].to_i > 30.seconds.ago.to_i
      @error = "Please wait a moment before sending another message."

      return render :index, status: :too_many_requests
    end

    begin
      ContactMailer.send_contact(@fields).deliver_now
    rescue StandardError => e
      Rails.logger.error("Contact delivery failed: #{e.class}")

      @error = "Something went wrong. Please email me directly at mel@mel-langhoff.com."

      return render :index, status: :service_unavailable
    end

    session[:last_contact_at] = Time.current.to_i

    redirect_to contact_path(anchor: "contact-form"),
      notice: "Thanks for reaching out! I'll be in touch soon.",
      status: :see_other
  end

  private

  def contact_params
    params.require(:contact).permit(
      :name,
      :email,
      :subject,
      :reason,
      :message,
      :website
    )
  end




  def valid_contact?
    limits = {
      name: 100,
      email: 254,
      subject: 150,
      message: 5000
    }

    return false unless limits.all? do |field, limit|
      value = @fields[field]
      value.is_a?(String) && value.present? && value.length <= limit
    end

    return false unless REASONS.include?(@fields[:reason])

    return false if @fields[:subject].match?(/[\r\n]/)

    return false if @fields[:email].match?(/[\r\n]/)

    @fields[:email].match?(URI::MailTo::EMAIL_REGEXP)
  end

end