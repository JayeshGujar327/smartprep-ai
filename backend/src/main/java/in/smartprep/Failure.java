package in.smartprep;

public class Failure extends RuntimeException {
  public final int status;

  public Failure(int status, String text) {
    super(text);
    this.status = status;
  }
}
